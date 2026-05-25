import app.services.chatbot_service as chatbot_service
from app.models.health_data import HealthData


def test_chatbot_data_collection_stores_health_record(client, app):
    messages = [
        "I walked 5000 steps",
        "I slept 6 hours",
        "I consumed 2200 calories",
        "mood is 4",
    ]

    for message in messages:
        response = client.post("/api/chatbot/message", json={"user_id": 1, "message": message})
        assert response.status_code == 200

    payload = response.get_json()
    assert payload["type"] == "data_collection"
    assert "saved successfully" in payload["response"].lower()

    with app.app_context():
        record = HealthData.query.filter_by(user_id=1).first()
        assert record is not None
        assert record.steps == 5000
        assert record.sleep == 6.0
        assert record.calories == 2200.0
        assert record.mood == 4


def test_chatbot_prediction_route_triggers_prediction_type(client, monkeypatch):
    def fake_prediction(_user_id, _message, clear_old_predictions=True):
        return (
            {
                "metric_type": "steps",
                "records_used": 7,
                "predictions": [{"prediction_date": "2026-04-18", "predicted_value": 7300}],
            },
            "Generated forecast successfully.",
        )

    monkeypatch.setattr(chatbot_service, "run_prediction_for_user", fake_prediction)
    response = client.post(
        "/api/chatbot/message",
        json={"user_id": 1, "message": "Predict my steps for next week"},
    )
    assert response.status_code == 200
    payload = response.get_json()
    assert payload["type"] == "prediction"
    assert "forecast" in payload["response"].lower()


def test_dashboard_returns_sorted_health_and_predictions(client, seed_health_data, seed_predictions):
    response = client.get("/api/dashboard/data", query_string={"user_id": 1})
    assert response.status_code == 200

    payload = response.get_json()
    assert "health" in payload
    assert "predictions" in payload
    assert payload["health"][0]["date_recorded"] <= payload["health"][1]["date_recorded"]
    assert payload["predictions"][0]["prediction_date"] <= payload["predictions"][1]["prediction_date"]
