from __future__ import annotations

from app.models.health_data import HealthData

LOW_SLEEP_THRESHOLD = 7.0
LOW_STEPS_THRESHOLD = 7000


def build_recommendations(recent_rows: list[HealthData]) -> list[str]:
    if not recent_rows:
        return ["I need more data to generate personalized recommendations."]

    recommendations: list[str] = []
    avg_sleep = sum(row.sleep for row in recent_rows) / len(recent_rows)
    avg_steps = sum(row.steps for row in recent_rows) / len(recent_rows)

    if avg_sleep < LOW_SLEEP_THRESHOLD:
        recommendations.append(
            "Your sleep looks low this week. Try a consistent bedtime and reduce screen time before sleep."
        )

    if avg_steps < LOW_STEPS_THRESHOLD:
        recommendations.append(
            "Your activity is below the target range. Add short walks during the day to increase step count."
        )

    trend_warnings = _get_decreasing_trend_warnings(recent_rows)
    recommendations.extend(trend_warnings)

    if not recommendations:
        recommendations.append("Great consistency this week. Keep maintaining your current routine.")

    return recommendations


def _get_decreasing_trend_warnings(recent_rows: list[HealthData]) -> list[str]:
    if len(recent_rows) < 6:
        return []

    # recent_rows come as newest first; reverse for chronological comparisons.
    chronological_rows = list(reversed(recent_rows))
    previous_window = chronological_rows[:3]
    current_window = chronological_rows[-3:]

    previous_avg_steps = sum(row.steps for row in previous_window) / len(previous_window)
    current_avg_steps = sum(row.steps for row in current_window) / len(current_window)

    previous_avg_sleep = sum(row.sleep for row in previous_window) / len(previous_window)
    current_avg_sleep = sum(row.sleep for row in current_window) / len(current_window)

    warnings: list[str] = []
    if current_avg_steps < previous_avg_steps:
        warnings.append("Your step trend is decreasing compared to earlier days. Consider scheduling daily walk goals.")
    if current_avg_sleep < previous_avg_sleep:
        warnings.append("Your sleep trend is decreasing. Consider improving sleep hygiene and nighttime routine.")

    return warnings
