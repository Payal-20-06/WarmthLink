from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Literal
Role = Literal['ngo','volunteer','donor','community','admin']
class RegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8)
    role: Literal['ngo','volunteer','donor','community']
    phone: str | None = None
    organization: str | None = Field(default=None, max_length=180)
    location: str | None = Field(default=None, max_length=120)
class LoginIn(BaseModel): email: EmailStr; password: str
class NGOIn(BaseModel): organization_name: str; address: str = ''; city: str; registration_number: str | None = None
class InventoryIn(BaseModel):
    item_name: str; category: str; total_quantity: int = Field(ge=0); distributed_quantity: int = Field(default=0, ge=0)
    min_threshold: int = Field(default=0, ge=0); location: str = ''; condition: str = 'New'; unit: str = 'piece'
class InventoryUpdate(BaseModel):
    item_name: str | None = None; category: str | None = None; total_quantity: int | None = Field(default=None, ge=0)
    distributed_quantity: int | None = Field(default=None, ge=0); min_threshold: int | None = Field(default=None, ge=0)
    location: str | None = None; condition: str | None = None; unit: str | None = None
class RequestIn(BaseModel):
    community_name: str = 'Community'; item_name: str; category: str; quantity: int = Field(gt=0)
    families_affected: int = Field(default=1, gt=0); urgency: Literal['Critical','High','Medium','Low'] = 'Medium'
    city: str; address: str; description: str | None = None; image_url: str | None = None
class StatusIn(BaseModel): status: str
class AllocateIn(BaseModel): request_id: str; inventory_id: str; quantity: int = Field(gt=0)
class TransferIn(BaseModel): to_ngo_id: str; inventory_id: str; quantity: int = Field(gt=0); reason: str | None = None
class DeliveryAssignIn(BaseModel): volunteer_user_id: str
class DeliveryStatusIn(BaseModel): status: Literal['Assigned','Picked Up','In Transit','Delivered','Receipt Confirmed']; notes: str | None = None
class DonationIn(BaseModel):
    item_name: str; category: str = 'Other Essentials'; quantity: int = Field(gt=0); city: str
    target_ngo_name: str | None = None; image_url: str | None = None; notes: str | None = None
