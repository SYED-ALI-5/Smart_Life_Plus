from __future__ import annotations

import json
from pathlib import Path
import pickle
import re

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.svm import LinearSVC
from sklearn.naive_bayes import MultinomialNB
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix

MODEL_PATH = Path(__file__).parent.parent.parent / "models" / "intent_classifier.pkl"
DATA_PATH = Path(__file__).parent.parent.parent / "data" / "training" / "intent_training_data.json"


class IntentClassifier:
    def __init__(
        self,
        vectorizer: TfidfVectorizer | None = None,
        model: LogisticRegression | None = None,
        classes: list[str] | None = None,
    ):
        self.vectorizer = vectorizer
        self.model = model
        self.classes = classes

    def load_training_data(self) -> tuple[list[str], list[str]]:
        if not DATA_PATH.exists():
            raise FileNotFoundError(f"Training data not found at {DATA_PATH}")

        with open(DATA_PATH, "r") as f:
            data = json.load(f)

        texts, labels = [], []
        for intent, samples in data.items():
            for sample in samples:
                texts.append(self._normalize(sample))
                labels.append(intent)

        return texts, labels

    def _normalize(self, text: str) -> str:
        cleaned = re.sub(r"\s+", " ", text.strip().lower())
        return cleaned

    def train(self, X: list[str], y: list[str]) -> "IntentClassifier":
        self.vectorizer = TfidfVectorizer(
            ngram_range=(1, 3),
            min_df=1,
            max_features=5000,
            sublinear_tf=True,
        )
        X_features = self.vectorizer.fit_transform(X)

        self.model = LogisticRegression(
            max_iter=1000,
            random_state=42,
            class_weight="balanced",
            C=1.0,
        )
        self.model.fit(X_features, y)

        self.classes = sorted(set(y))
        return self

    def predict(self, text: str) -> tuple[str, float]:
        if self.model is None or self.vectorizer is None:
            self.load()

        normalized = self._normalize(text)
        features = self.vectorizer.transform([normalized])
        prediction = self.model.predict(features)[0]

        try:
            probabilities = self.model.predict_proba(features)[0]
            confidence = float(max(probabilities))
        except AttributeError:
            confidence = 0.8

        return prediction, confidence

    def evaluate(self, X: list[str], y: list[str]) -> dict:
        if self.model is None or self.vectorizer is None:
            self.load()

        X_features = self.vectorizer.transform(X)
        y_pred = self.model.predict(X_features)

        report = classification_report(y, y_pred, output_dict=True, zero_division=0)
        cm = confusion_matrix(y, y_pred, labels=self.classes)

        return {
            "classification_report": report,
            "confusion_matrix": cm.tolist(),
            "classes": self.classes,
        }

    def save(self, path: Path | None = None) -> None:
        save_path = path or MODEL_PATH
        save_path.parent.mkdir(parents=True, exist_ok=True)

        with open(save_path, "wb") as f:
            pickle.dump(
                {
                    "vectorizer": self.vectorizer,
                    "model": self.model,
                    "classes": self.classes,
                },
                f,
            )

    def load(self, path: Path | None = None) -> "IntentClassifier":
        load_path = path or MODEL_PATH

        if not load_path.exists():
            raise FileNotFoundError(f"Model not found at {load_path}")

        with open(load_path, "rb") as f:
            data = pickle.load(f)

        self.vectorizer = data["vectorizer"]
        self.model = data["model"]
        self.classes = data["classes"]

        return self


_intent_classifier: IntentClassifier | None = None


def get_intent_classifier() -> IntentClassifier:
    global _intent_classifier
    if _intent_classifier is None:
        if MODEL_PATH.exists():
            _intent_classifier = IntentClassifier().load()
        else:
            _intent_classifier = train_and_save()
    return _intent_classifier


def train_and_save() -> IntentClassifier:
    classifier = IntentClassifier()
    texts, labels = classifier.load_training_data()

    X_train, X_test, y_train, y_test = train_test_split(
        texts, labels, test_size=0.2, random_state=42, stratify=labels
    )

    classifier.train(X_train, y_train)
    classifier.save()

    evaluation = classifier.evaluate(X_test, y_test)
    print("Model trained and saved!")
    print(classification_report(y_test, classifier.model.predict(classifier.vectorizer.transform(X_test)), zero_division=0))

    return classifier


def classify_intent(text: str) -> dict[str, str | float]:
    classifier = get_intent_classifier()
    intent, confidence = classifier.predict(text)
    return {"intent": intent, "confidence": round(confidence, 4)}