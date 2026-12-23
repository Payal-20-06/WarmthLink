import json
import os
import psycopg
from datetime import datetime, timezone

DATABASE_URL = os.environ["DATABASE_URL"]

def handler(event, context):
    """
    Triggered by FastAPI after every inventory update.
    Checks if available_quantity < min_threshold and stores a low-stock alert
    by updating the inventory record's updated_at so the /alerts/low-stock
    endpoint picks it up automatically.

    Event payload:
    {
        "inventory_id": "<uuid>",
        "item_name": "<str>",
        "ngo_id": "<uuid>",
        "ngo_name": "<str>",
        "available_quantity": <int>,
        "min_threshold": <int>
    }
    """
    try:
        inventory_id = event["inventory_id"]
        available = int(event["available_quantity"])
        threshold = int(event["min_threshold"])
        item_name = event["item_name"]
        ngo_name = event.get("ngo_name", "NGO")

        if threshold <= 0 or available >= threshold:
            return {"triggered": False, "reason": "Stock is sufficient"}

        deficit = threshold - available

        # Write a notification row so NGO users see the alert in-app
        with psycopg.connect(DATABASE_URL) as conn:
            with conn.cursor() as cur:
                # Find all users belonging to this NGO
                cur.execute(
                    """
                    SELECT u.id FROM users u
                    JOIN ngos n ON n.user_id = u.id
                    WHERE n.id = %s AND u.is_active = TRUE
                    """,
                    (event["ngo_id"],)
                )
                rows = cur.fetchall()
                now = datetime.now(timezone.utc)
                for (user_id,) in rows:
                    cur.execute(
                        """
                        INSERT INTO notifications (id, user_id, title, message, is_read, created_at)
                        VALUES (gen_random_uuid(), %s, %s, %s, FALSE, %s)
                        """,
                        (
                            user_id,
                            f"Low Stock Alert: {item_name}",
                            f"{ngo_name} — {item_name} is low. Available: {available}, Minimum: {threshold}. Restock {deficit} units soon.",
                            now,
                        )
                    )
                conn.commit()

        return {
            "triggered": True,
            "inventory_id": inventory_id,
            "item_name": item_name,
            "available": available,
            "threshold": threshold,
            "deficit": deficit,
        }

    except Exception as e:
        print(f"Lambda error: {e}")
        raise
