import uuid
import json
import boto3
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.db.session import get_db
from app.models.models import User, NGO, Inventory, CommunityRequest, Allocation, Transfer, Delivery, Donation, Notification
from app.schemas.schemas import NGOIn, InventoryIn, InventoryUpdate, RequestIn, StatusIn, AllocateIn, TransferIn, DeliveryAssignIn, DeliveryStatusIn, DonationIn
from app.api.deps import get_current_user, require_roles
from app.core.config import settings

router = APIRouter(tags=['WarmthLink resources'])

def trigger_low_stock_lambda(inventory: Inventory, ngo: NGO):
    if not settings.lambda_function_name:
        return
    try:
        client = boto3.client('lambda', region_name=settings.lambda_region)
        payload = {
            'inventory_id': str(inventory.id),
            'item_name': inventory.item_name,
            'ngo_id': str(inventory.ngo_id),
            'ngo_name': ngo.organization_name,
            'available_quantity': inventory.available_quantity,
            'min_threshold': inventory.min_threshold,
        }
        client.invoke(
            FunctionName=settings.lambda_function_name,
            InvocationType='Event',  # async, non-blocking
            Payload=json.dumps(payload).encode(),
        )
    except Exception as e:
        print(f'Lambda trigger failed (non-fatal): {e}')
def notify(db: Session, user_id, title: str, message: str):
    db.add(Notification(user_id=user_id, title=title, message=message, is_read=False))

def notify_admins(db: Session, title: str, message: str):
    for admin_user in db.query(User).filter(User.role == 'admin', User.is_active == True).all():
        notify(db, admin_user.id, title, message)

def uid(value: str):
    try: return uuid.UUID(value)
    except (ValueError, TypeError): raise HTTPException(400, 'Invalid ID')
def get_ngo(db: Session, user: User):
    ngo = db.query(NGO).filter(NGO.user_id == user.id).first()
    if not ngo: raise HTTPException(404, 'NGO profile not found')
    return ngo
def ngo_name(db, ngo_id):
    n = db.get(NGO, ngo_id)
    return n.organization_name if n else 'NGO'
def user_name(db, user_id):
    u = db.get(User, user_id) if user_id else None
    return u.name if u else 'Unassigned'
def request_out(db, x):
    allocated = db.query(func.coalesce(func.sum(Allocation.quantity), 0)).filter(Allocation.request_id == x.id).scalar() or 0
    reporter = db.get(User, x.community_user_id)
    return {'id': str(x.id), 'community_name': x.community_name, 'item_name': x.item_name, 'category': x.category,
            'quantity': x.quantity, 'quantity_allocated': int(allocated), 'families_affected': x.families_affected,
            'urgency': x.urgency, 'city': x.city, 'address': x.address, 'location': x.address,
            'status': x.status, 'description': x.description or '', 'image_url': x.image_url,
            'reported_by': reporter.name if reporter else 'Community', 'reported_at': x.created_at.date().isoformat()}

@router.post('/ngos', status_code=201)
def create_ngo(data: NGOIn, db: Session = Depends(get_db), user: User = Depends(require_roles('ngo'))):
    existing = db.query(NGO).filter(NGO.user_id == user.id).first()
    if existing: raise HTTPException(409, 'NGO profile already exists')
    ngo = NGO(user_id=user.id, **data.model_dump()); db.add(ngo); db.commit(); db.refresh(ngo)
    return {'success': True, 'data': {'id': str(ngo.id), 'verification_status': ngo.verification_status}}

@router.get('/ngos')
def list_ngos(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    rows = db.query(NGO).order_by(NGO.created_at.desc()).all(); out=[]
    for x in rows:
        u=db.get(User,x.user_id)
        families = db.query(func.coalesce(func.sum(CommunityRequest.families_affected), 0)).join(
            Allocation, Allocation.request_id == CommunityRequest.id
        ).filter(Allocation.ngo_id == x.id, CommunityRequest.status == 'Fulfilled').scalar() or 0
        active_volunteers = db.query(func.count(func.distinct(Delivery.volunteer_user_id))).join(
            Allocation, Allocation.id == Delivery.allocation_id
        ).filter(Allocation.ngo_id == x.id, Delivery.volunteer_user_id.isnot(None),
                 Delivery.status.notin_(['Delivered', 'Receipt Confirmed'])).scalar() or 0
        capacity = db.query(func.coalesce(func.sum(Inventory.total_quantity), 0)).filter(Inventory.ngo_id == x.id).scalar() or 0
        out.append({'id':str(x.id),'user_id':str(x.user_id),'name':x.organization_name,'organization_name':x.organization_name,
                    'region':x.city,'city':x.city,'address':x.address,'contact_person':u.name if u else '',
                    'email':u.email if u else '', 'phone':(u.phone or '') if u else '',
                    'verified':x.verification_status=='Verified','verification_status':x.verification_status,
                    'active_volunteers':int(active_volunteers),'families_served':int(families),'storage_capacity':int(capacity),
                    'joined_date':x.created_at.date().isoformat(),'specialization':'Winter Relief'})
    return {'success':True,'data':out}

@router.get('/ngos/{ngo_id}')
def get_ngo_detail(ngo_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    x=db.get(NGO,uid(ngo_id))
    if not x: raise HTTPException(404,'NGO not found')
    return {'success':True,'data':{'id':str(x.id),'organization_name':x.organization_name,'address':x.address,'city':x.city,'verification_status':x.verification_status}}

@router.patch('/ngos/{ngo_id}/verification')
def verify_ngo(ngo_id: str, data: StatusIn, db: Session = Depends(get_db), admin: User = Depends(require_roles('admin'))):
    if data.status not in ['Pending Review','Verified','Rejected','Suspended']: raise HTTPException(400,'Invalid NGO status')
    x=db.get(NGO,uid(ngo_id))
    if not x: raise HTTPException(404,'NGO not found')
    x.verification_status=data.status; u=db.get(User,x.user_id); u.is_verified=(data.status=='Verified')
    notify(db, u.id, 'NGO verification updated', f'Your NGO verification status is now {data.status}.')
    db.commit(); return {'success':True,'data':{'id':str(x.id),'verification_status':x.verification_status}}

@router.get('/volunteers')
def list_volunteers(db: Session=Depends(get_db), user: User=Depends(require_roles('ngo','admin'))):
    q=db.query(User).filter(User.role=='volunteer')
    if user.role=='ngo': q=q.filter(User.is_verified==True)
    rows=q.order_by(User.created_at.desc()).all(); out=[]
    for u in rows:
        all_d=db.query(Delivery).filter(Delivery.volunteer_user_id==u.id).all()
        done=sum(1 for d in all_d if d.status in ['Delivered','Receipt Confirmed'])
        out.append({'id':str(u.id),'name':u.name,'email':u.email,'region':u.location or '', 'vehicle_type':'Not specified',
                    'completed_deliveries':done,'active_tasks':len(all_d)-done,'status':'Verified' if u.is_verified else 'Pending Review',
                    'joined_date':u.created_at.date().isoformat()})
    return {'success':True,'data':out}

@router.patch('/volunteers/{volunteer_id}/verification')
def verify_volunteer(volunteer_id: str, data: StatusIn, db: Session=Depends(get_db), admin: User=Depends(require_roles('admin'))):
    if data.status not in ['Verified','Pending Review','Suspended']: raise HTTPException(400,'Invalid volunteer status')
    u=db.get(User,uid(volunteer_id))
    if not u or u.role!='volunteer': raise HTTPException(404,'Volunteer not found')
    u.is_verified=data.status=='Verified'; notify(db, u.id, 'Volunteer verification updated', f'Your volunteer verification status is now {data.status}.'); db.commit()
    return {'success':True,'data':{'id':str(u.id),'status':data.status}}



@router.get('/verification/my-status')
def my_verification_status(db: Session = Depends(get_db), user: User = Depends(require_roles('ngo','volunteer'))):
    if user.role == 'ngo':
        ngo = get_ngo(db, user)
        return {'success': True, 'data': {'role': 'ngo', 'status': ngo.verification_status,
                                          'organization_name': ngo.organization_name}}
    status = 'Verified' if user.is_verified else 'Pending Review'
    return {'success': True, 'data': {'role': 'volunteer', 'status': status,
                                      'name': user.name}}

@router.get('/inventory')
def list_inventory(db: Session=Depends(get_db), user: User=Depends(require_roles('ngo','admin')), ngo_id: str|None=Query(None)):
    q=db.query(Inventory)
    if user.role=='ngo': q=q.filter(Inventory.ngo_id==get_ngo(db,user).id)
    elif ngo_id: q=q.filter(Inventory.ngo_id==uid(ngo_id))
    rows=q.order_by(Inventory.updated_at.desc()).all(); out=[]
    for x in rows:
        n=db.get(NGO,x.ngo_id)
        out.append({'id':str(x.id),'ngo_id':str(x.ngo_id),'ngo_name':n.organization_name if n else 'NGO',
                    'item_name':x.item_name,'name':x.item_name,'category':x.category,'total_quantity':x.total_quantity,
                    'available_quantity':x.available_quantity,'reserved_quantity':x.reserved_quantity,
                    'distributed_quantity':x.distributed_quantity,'min_threshold':x.min_threshold,
                    'location':x.location or (n.city if n else ''),'condition':x.condition,'unit':x.unit,
                    'updated_at':x.updated_at.date().isoformat()})
    return {'success':True,'data':out}

@router.post('/inventory',status_code=201)
def add_inventory(data:InventoryIn,db:Session=Depends(get_db),user:User=Depends(require_roles('ngo'))):
    ngo=get_ngo(db,user)
    if ngo.verification_status!='Verified': raise HTTPException(403,'Your NGO must be verified before managing inventory')
    if data.distributed_quantity > data.total_quantity: raise HTTPException(422,'Distributed quantity cannot exceed total quantity')
    x=Inventory(ngo_id=ngo.id,**data.model_dump(),available_quantity=data.total_quantity,reserved_quantity=0)
    db.add(x); db.commit(); db.refresh(x)
    return {'success':True,'data':{'id':str(x.id),'available_quantity':x.available_quantity}}

@router.patch('/inventory/{item_id}')
def update_inventory(item_id:str,data:InventoryUpdate,db:Session=Depends(get_db),user:User=Depends(require_roles('ngo'))):
    x=db.get(Inventory,uid(item_id)); ngo=get_ngo(db,user)
    if not x or x.ngo_id!=ngo.id: raise HTTPException(404,'Inventory item not found')
    if ngo.verification_status!='Verified': raise HTTPException(403,'Your NGO must be verified before managing inventory')
    changes=data.model_dump(exclude_unset=True)
    if 'total_quantity' in changes:
        total=changes['total_quantity']
        if total < x.reserved_quantity: raise HTTPException(409,'Total quantity cannot be below reserved quantity')
        x.total_quantity=total; x.available_quantity=total-x.reserved_quantity
    for key,value in changes.items():
        if key!='total_quantity': setattr(x,key,value)
    db.commit()
    trigger_low_stock_lambda(x, ngo)
    return {'success':True,'message':'Inventory updated'}

@router.delete('/inventory/{item_id}',status_code=204)
def delete_inventory(item_id:str,db:Session=Depends(get_db),user:User=Depends(require_roles('ngo'))):
    x=db.get(Inventory,uid(item_id)); ngo=get_ngo(db,user)
    if not x or x.ngo_id!=ngo.id: raise HTTPException(404,'Inventory item not found')
    if ngo.verification_status!='Verified': raise HTTPException(403,'Your NGO must be verified before managing inventory')
    if x.reserved_quantity: raise HTTPException(409,'Cannot delete inventory with reserved stock')
    db.delete(x); db.commit(); return None

@router.post('/requests',status_code=201)
def create_request(data:RequestIn,db:Session=Depends(get_db),user:User=Depends(require_roles('community','volunteer'))):
    x=CommunityRequest(community_user_id=user.id,**data.model_dump()); db.add(x); notify_admins(db, 'New community request', f'{user.name} submitted a request for {data.quantity} {data.item_name}.'); db.commit(); db.refresh(x)
    return {'success':True,'data':request_out(db,x)}

@router.get('/requests')
def list_requests(db:Session=Depends(get_db),user:User=Depends(require_roles('ngo','volunteer','community','admin'))):
    q=db.query(CommunityRequest)
    if user.role=='community': q=q.filter(CommunityRequest.community_user_id==user.id)
    rows=q.order_by(CommunityRequest.created_at.desc()).all()
    return {'success':True,'data':[request_out(db,x) for x in rows]}

@router.patch('/requests/{request_id}/status')
def request_status(request_id:str,data:StatusIn,db:Session=Depends(get_db),user:User=Depends(get_current_user)):
    allowed=['Pending Verification','Verified','Matched','Approved','Rejected','Fulfilled']
    if data.status not in allowed: raise HTTPException(400,'Invalid request status')
    x=db.get(CommunityRequest,uid(request_id))
    if not x: raise HTTPException(404,'Request not found')
    if user.role=='admin': pass
    elif user.role=='ngo':
        ngo=get_ngo(db,user)
        if data.status not in ['Approved','Rejected'] or x.status not in ['Verified','Matched']:
            raise HTTPException(403,'NGOs may approve or reject verified requests only')
    else: raise HTTPException(403,'Forbidden')
    x.status=data.status; notify(db, x.community_user_id, 'Community request updated', f'Your request status is now {data.status}.'); db.commit(); return {'success':True,'data':{'status':x.status}}

@router.get('/matching/recommendations')
def recommendations(db:Session=Depends(get_db),user:User=Depends(require_roles('ngo','admin'))):
    q=db.query(CommunityRequest).filter(CommunityRequest.status=='Verified')
    rows=q.all(); results=[]
    for req in rows:
        stocks=db.query(Inventory).join(NGO,Inventory.ngo_id==NGO.id).filter(func.lower(Inventory.item_name)==req.item_name.lower(),func.lower(NGO.city)==req.city.lower(),Inventory.available_quantity>0,NGO.verification_status=='Verified')
        if user.role=='ngo': stocks=stocks.filter(Inventory.ngo_id==get_ngo(db,user).id)
        for stock in stocks.all(): results.append({'request_id':str(req.id),'inventory_id':str(stock.id),'ngo_id':str(stock.ngo_id),'item_name':req.item_name,'requested':req.quantity,'available':stock.available_quantity,'suggested_quantity':min(req.quantity,stock.available_quantity),'city':req.city})
    return {'success':True,'data':results}

@router.post('/matching/allocate',status_code=201)
def allocate(data:AllocateIn,db:Session=Depends(get_db),user:User=Depends(require_roles('ngo','admin'))):
    stock=db.query(Inventory).filter(Inventory.id==uid(data.inventory_id)).with_for_update().first(); req=db.query(CommunityRequest).filter(CommunityRequest.id==uid(data.request_id)).with_for_update().first()
    if not stock or not req: raise HTTPException(404,'Request or inventory not found')
    if user.role=='ngo':
        current_ngo=get_ngo(db,user)
        if current_ngo.verification_status!='Verified': raise HTTPException(403,'Your NGO must be verified before allocating resources')
        if stock.ngo_id!=current_ngo.id: raise HTTPException(403,'Cannot allocate another NGO inventory')
    if req.status not in ['Verified','Matched','Approved']: raise HTTPException(409,'Request must be verified before allocation')
    already_allocated=db.query(func.coalesce(func.sum(Allocation.quantity),0)).filter(Allocation.request_id==req.id).scalar() or 0
    if already_allocated+data.quantity>req.quantity: raise HTTPException(409,'Allocation exceeds the remaining requested quantity')
    if stock.available_quantity<data.quantity: raise HTTPException(409,'Insufficient available stock')
    stock.available_quantity-=data.quantity; stock.reserved_quantity+=data.quantity
    a=Allocation(request_id=req.id,inventory_id=stock.id,ngo_id=stock.ngo_id,quantity=data.quantity,status='Reserved')
    db.add(a); db.flush()
    db.add(Delivery(allocation_id=a.id,status='Assigned'))
    notify(db, req.community_user_id, 'Resources matched', f'{data.quantity} {stock.item_name} have been reserved for your request.')
    allocated=db.query(func.coalesce(func.sum(Allocation.quantity),0)).filter(Allocation.request_id==req.id).scalar() or 0
    req.status='Approved' if allocated>=req.quantity else 'Matched'
    db.commit(); db.refresh(a)
    return {'success':True,'data':{'allocation_id':str(a.id),'reserved_quantity':data.quantity}}

@router.get('/transfers')
def list_transfers(db:Session=Depends(get_db),user:User=Depends(require_roles('ngo','admin'))):
    q=db.query(Transfer)
    if user.role=='ngo':
        ngo=get_ngo(db,user); q=q.filter((Transfer.from_ngo_id==ngo.id)|(Transfer.to_ngo_id==ngo.id))
    rows=q.order_by(Transfer.created_at.desc()).all(); out=[]
    for x in rows:
        stock=db.get(Inventory,x.inventory_id)
        out.append({'id':str(x.id),'from_ngo_id':str(x.from_ngo_id),'from_ngo_name':ngo_name(db,x.from_ngo_id),
                    'to_ngo_id':str(x.to_ngo_id),'to_ngo_name':ngo_name(db,x.to_ngo_id),'inventory_id':str(x.inventory_id),
                    'item_name':stock.item_name if stock else '', 'category':stock.category if stock else '',
                    'quantity':x.quantity,'status':x.status,'reason':x.reason or '', 'requested_at':x.created_at.date().isoformat()})
    return {'success':True,'data':out}

@router.get('/transfers/suggestions')
def transfer_suggestions(db:Session=Depends(get_db),user:User=Depends(require_roles('ngo','admin'))):
    current=get_ngo(db,user) if user.role=='ngo' else None
    requests=db.query(CommunityRequest).filter(CommunityRequest.status=='Verified').all(); out=[]
    for req in requests:
        q=db.query(Inventory,NGO).join(NGO,Inventory.ngo_id==NGO.id).filter(Inventory.item_name.ilike(req.item_name),NGO.city!=req.city,Inventory.available_quantity>0,NGO.verification_status=='Verified')
        if current: q=q.filter(Inventory.ngo_id!=current.id)
        for stock,ngo in q.all(): out.append({'request_id':str(req.id),'source_ngo_id':str(ngo.id),'source_city':ngo.city,'item_name':stock.item_name,'inventory_id':str(stock.id),'available_quantity':stock.available_quantity,'needed_in':req.city})
    return {'success':True,'data':out}

@router.post('/transfers',status_code=201)
def create_transfer(data:TransferIn,db:Session=Depends(get_db),user:User=Depends(require_roles('ngo'))):
    source=get_ngo(db,user)
    if source.verification_status!='Verified': raise HTTPException(403,'Your NGO must be verified before requesting transfers')
    stock=db.query(Inventory).filter(Inventory.id==uid(data.inventory_id)).with_for_update().first(); target=db.get(NGO,uid(data.to_ngo_id))
    if not stock or stock.ngo_id!=source.id: raise HTTPException(404,'Source inventory not found')
    if not target or target.id==source.id or target.verification_status!='Verified': raise HTTPException(400,'Invalid destination NGO')
    if stock.available_quantity<data.quantity: raise HTTPException(409,'Insufficient available stock')
    stock.available_quantity-=data.quantity; stock.reserved_quantity+=data.quantity
    transfer=Transfer(from_ngo_id=source.id,to_ngo_id=target.id,inventory_id=stock.id,quantity=data.quantity,reason=data.reason,status='Requested')
    db.add(transfer); db.commit(); db.refresh(transfer)
    return {'success':True,'data':{'id':str(transfer.id),'status':transfer.status}}

@router.patch('/transfers/{transfer_id}/status')
def transfer_status(transfer_id:str,data:StatusIn,db:Session=Depends(get_db),user:User=Depends(get_current_user)):
    if data.status not in ['Requested','Approved','Reserved','Completed','Rejected']: raise HTTPException(400,'Invalid transfer status')
    t=db.query(Transfer).filter(Transfer.id==uid(transfer_id)).with_for_update().first()
    if not t: raise HTTPException(404,'Transfer not found')
    if user.role=='ngo':
        ngo=get_ngo(db,user)
        if ngo.id not in [t.from_ngo_id,t.to_ngo_id]: raise HTTPException(403,'Not your transfer')
        if ngo.id!=t.to_ngo_id or data.status not in ['Approved','Rejected']: raise HTTPException(403,'Only destination NGO can approve/reject')
    elif user.role!='admin': raise HTTPException(403,'Forbidden')
    if t.status in ['Completed','Rejected']: raise HTTPException(409,'Transfer already closed')
    stock=db.query(Inventory).filter(Inventory.id==t.inventory_id).with_for_update().first()
    if data.status=='Rejected': stock.reserved_quantity-=t.quantity; stock.available_quantity+=t.quantity
    if data.status=='Completed':
        stock.reserved_quantity-=t.quantity; stock.total_quantity-=t.quantity
        target_stock=db.query(Inventory).filter(Inventory.ngo_id==t.to_ngo_id,func.lower(Inventory.item_name)==stock.item_name.lower()).with_for_update().first()
        if target_stock:
            target_stock.total_quantity+=t.quantity; target_stock.available_quantity+=t.quantity
        else:
            db.add(Inventory(ngo_id=t.to_ngo_id,item_name=stock.item_name,category=stock.category,total_quantity=t.quantity,available_quantity=t.quantity,reserved_quantity=0,distributed_quantity=0,min_threshold=0,location='',condition=stock.condition,unit=stock.unit))
    t.status=data.status; db.commit(); return {'success':True,'data':{'status':t.status}}

@router.post('/deliveries/{allocation_id}/assign')
def assign_delivery(allocation_id:str,data:DeliveryAssignIn,db:Session=Depends(get_db),user:User=Depends(require_roles('ngo','admin'))):
    allocation=db.get(Allocation,uid(allocation_id))
    if not allocation: raise HTTPException(404,'Allocation not found')
    if user.role=='ngo' and allocation.ngo_id!=get_ngo(db,user).id: raise HTTPException(403,'Not your allocation')
    volunteer=db.get(User,uid(data.volunteer_user_id))
    if not volunteer or volunteer.role!='volunteer' or not volunteer.is_verified: raise HTTPException(400,'A verified volunteer account is required')
    d=db.query(Delivery).filter(Delivery.allocation_id==allocation.id).first()
    if not d: d=Delivery(allocation_id=allocation.id); db.add(d)
    d.volunteer_user_id=volunteer.id; notify(db, volunteer.id, 'New delivery assigned', 'A new WarmthLink delivery has been assigned to you.'); db.commit(); db.refresh(d)
    return {'success':True,'data':{'id':str(d.id),'status':d.status}}

@router.get('/deliveries')
def list_deliveries(db:Session=Depends(get_db),user:User=Depends(require_roles('volunteer','community','ngo','admin'))):
    q=db.query(Delivery)
    if user.role=='volunteer': q=q.filter(Delivery.volunteer_user_id==user.id)
    elif user.role=='community': q=q.join(Allocation,Delivery.allocation_id==Allocation.id).join(CommunityRequest,Allocation.request_id==CommunityRequest.id).filter(CommunityRequest.community_user_id==user.id)
    elif user.role=='ngo': q=q.join(Allocation,Delivery.allocation_id==Allocation.id).filter(Allocation.ngo_id==get_ngo(db,user).id)
    rows=q.order_by(Delivery.updated_at.desc()).all(); out=[]
    for d in rows:
        a=db.get(Allocation,d.allocation_id); req=db.get(CommunityRequest,a.request_id) if a else None; stock=db.get(Inventory,a.inventory_id) if a else None
        out.append({'id':str(d.id),'allocation_id':str(d.allocation_id),'request_id':str(req.id) if req else '',
                    'community_name':req.community_name if req else 'Community','location':req.address if req else '',
                    'ngo_name':ngo_name(db,a.ngo_id) if a else '', 'volunteer_user_id':str(d.volunteer_user_id) if d.volunteer_user_id else None,
                    'volunteer_name':user_name(db,d.volunteer_user_id),'category':stock.category if stock else '',
                    'quantity':a.quantity if a else 0,'status':d.status,'urgency':req.urgency if req else 'Medium',
                    'scheduled_date':d.updated_at.date().isoformat(),'updated_at':d.updated_at.isoformat(), 'notes':d.notes or ''})
    return {'success':True,'data':out}

@router.patch('/deliveries/{delivery_id}/status')
def update_delivery(delivery_id:str,data:DeliveryStatusIn,db:Session=Depends(get_db),user:User=Depends(get_current_user)):
    d=db.get(Delivery,uid(delivery_id))
    if not d: raise HTTPException(404,'Delivery not found')
    if d.status=='Receipt Confirmed': raise HTTPException(409,'Delivery has already been receipt-confirmed')
    if user.role=='volunteer' and d.volunteer_user_id!=user.id: raise HTTPException(403,'Not your delivery')
    if user.role not in ['volunteer','admin']: raise HTTPException(403,'Forbidden')
    next_stage={'Assigned':'Picked Up','Picked Up':'In Transit','In Transit':'Delivered','Delivered':'Receipt Confirmed'}
    if data.status != d.status and next_stage.get(d.status) != data.status:
        raise HTTPException(409, f'Invalid delivery transition from {d.status} to {data.status}')
    d.status=data.status
    if data.notes is not None: d.notes=data.notes
    a_for_notice=db.get(Allocation,d.allocation_id)
    if a_for_notice:
        req_for_notice=db.get(CommunityRequest,a_for_notice.request_id)
        if req_for_notice: notify(db, req_for_notice.community_user_id, 'Delivery update', f'Your delivery status is now {data.status}.')
        ngo_for_notice=db.get(NGO,a_for_notice.ngo_id)
        if ngo_for_notice: notify(db, ngo_for_notice.user_id, 'Delivery update', f'A delivery status changed to {data.status}.')
    if data.status=='Receipt Confirmed':
        a=db.get(Allocation,d.allocation_id); stock=db.query(Inventory).filter(Inventory.id==a.inventory_id).with_for_update().first()
        stock.reserved_quantity=max(0,stock.reserved_quantity-a.quantity); stock.total_quantity=max(0,stock.total_quantity-a.quantity)
        stock.distributed_quantity+=a.quantity; a.status='Completed'
        req=db.get(CommunityRequest,a.request_id); allocated=db.query(func.coalesce(func.sum(Allocation.quantity),0)).filter(Allocation.request_id==req.id).scalar() or 0
        if allocated>=req.quantity: req.status='Fulfilled'
    db.commit(); return {'success':True,'data':{'status':d.status}}

@router.post('/donations',status_code=201)
def create_donation(data:DonationIn,db:Session=Depends(get_db),user:User=Depends(require_roles('donor'))):
    d=Donation(donor_user_id=user.id,**data.model_dump()); db.add(d); notify_admins(db, 'New donation pledge', f'{user.name} pledged {data.quantity} {data.item_name}.'); db.commit(); db.refresh(d)
    return {'success':True,'data':{'id':str(d.id),'status':d.status}}

@router.get('/donations')
def list_donations(db:Session=Depends(get_db),user:User=Depends(require_roles('donor','admin'))):
    q=db.query(Donation)
    if user.role=='donor': q=q.filter(Donation.donor_user_id==user.id)
    rows=q.order_by(Donation.created_at.desc()).all(); out=[]
    for x in rows:
        u=db.get(User,x.donor_user_id)
        out.append({'id':str(x.id),'donor_id':str(x.donor_user_id),'donor_name':u.name if u else '', 'item_name':x.item_name,
                    'category':x.category,'item_description':x.notes or '', 'quantity':x.quantity,'city':x.city,'location':x.city,
                    'target_ngo_name':x.target_ngo_name or '', 'image_url':x.image_url,'status':x.status,'created_at':x.created_at.date().isoformat()})
    return {'success':True,'data':out}

@router.patch('/donations/{donation_id}/status')
def donation_status(donation_id:str,data:StatusIn,db:Session=Depends(get_db),admin:User=Depends(require_roles('admin'))):
    if data.status not in ['Pledged','Scheduled Pickup','Received by NGO','Distributed']: raise HTTPException(400,'Invalid donation status')
    d=db.get(Donation,uid(donation_id))
    if not d: raise HTTPException(404,'Donation not found')
    d.status=data.status; donor=db.get(User,d.donor_user_id); notify(db, donor.id, 'Donation status updated', f'Your donation status is now {data.status}.'); db.commit(); return {'success':True,'data':{'status':d.status}}

@router.get('/alerts/low-stock')
def low_stock_alerts(db: Session = Depends(get_db), user: User = Depends(require_roles('ngo', 'admin')), ngo_id: str | None = Query(None)):
    q = db.query(Inventory).join(NGO, Inventory.ngo_id == NGO.id).filter(
        Inventory.available_quantity < Inventory.min_threshold,
        Inventory.min_threshold > 0,
        NGO.verification_status == 'Verified'
    )
    if user.role == 'ngo':
        q = q.filter(Inventory.ngo_id == get_ngo(db, user).id)
    elif ngo_id:
        q = q.filter(Inventory.ngo_id == uid(ngo_id))
    rows = q.all()
    out = []
    for x in rows:
        n = db.get(NGO, x.ngo_id)
        out.append({
            'id': str(x.id),
            'inventory_item_id': str(x.id),
            'item_name': x.item_name,
            'ngo_id': str(x.ngo_id),
            'ngo_name': n.organization_name if n else 'NGO',
            'available_stock': x.available_quantity,
            'min_threshold': x.min_threshold,
            'triggered_at': x.updated_at.isoformat()
        })
    return {'success': True, 'data': out}

@router.get('/analytics/public')
def public_analytics(db:Session=Depends(get_db)):
    return {'success':True,'data':{'verified_ngos':db.query(NGO).filter(NGO.verification_status=='Verified').count(),
      'fulfilled_requests':db.query(CommunityRequest).filter(CommunityRequest.status=='Fulfilled').count(),'total_donations':db.query(Donation).count()}}
@router.get('/analytics/ngo')
def ngo_analytics(db:Session=Depends(get_db),user:User=Depends(require_roles('ngo'))):
    ngo=get_ngo(db,user)
    return {'success':True,'data':{'inventory_items':db.query(Inventory).filter(Inventory.ngo_id==ngo.id).count(),
      'available_units':db.query(func.coalesce(func.sum(Inventory.available_quantity),0)).filter(Inventory.ngo_id==ngo.id).scalar(),
      'allocations':db.query(Allocation).filter(Allocation.ngo_id==ngo.id).count()}}
@router.get('/analytics/admin')
def admin_analytics(db:Session=Depends(get_db),user:User=Depends(require_roles('admin'))):
    return {'success':True,'data':{'users':db.query(User).count(),'ngos':db.query(NGO).count(),'requests':db.query(CommunityRequest).count(),
      'deliveries':db.query(Delivery).count(),'donations':db.query(Donation).count(),'volunteers':db.query(User).filter(User.role=='volunteer').count()}}
