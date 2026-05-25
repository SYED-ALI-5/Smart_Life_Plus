from app.utils.extensions import db


class HealthData(db.Model):
    __tablename__ = "health_data"
    __table_args__ = (db.UniqueConstraint("user_id", "date_recorded", name="uq_health_data_user_date"),)

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    steps = db.Column(db.Integer, nullable=False)
    sleep = db.Column(db.Float, nullable=False)
    calories = db.Column(db.Float, nullable=False)
    mood = db.Column(db.Integer, nullable=False)
    date_recorded = db.Column(db.Date, nullable=False, index=True)

    user = db.relationship("User", back_populates="health_data")
