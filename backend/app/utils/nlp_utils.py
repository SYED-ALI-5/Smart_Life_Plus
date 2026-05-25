import spacy

nlp = spacy.load("en_core_web_sm")


def get_nlp(text: str):
    return nlp(text)


def extract_tokens(text: str) -> list[str]:
    doc = nlp(text)
    return [token.text for token in doc]


def extract_lemmas(text: str) -> list[str]:
    doc = nlp(text)
    return [token.lemma_ for token in doc]


def extract_pos_tags(text: str) -> list[tuple[str, str]]:
    doc = nlp(text)
    return [(token.text, token.pos_) for token in doc]


def extract_entities(text: str) -> list[tuple[str, str]]:
    doc = nlp(text)
    return [(ent.text, ent.label_) for ent in doc.ents]


def get_numbers(text: str) -> list[tuple[str, int]]:
    doc = nlp(text)
    numbers = []
    for token in doc:
        if token.pos_ == "NUM":
            try:
                numbers.append((token.text, int(token.text)))
            except ValueError:
                try:
                    numbers.append((token.text, int(float(token.text))))
                except ValueError:
                    pass
    return numbers


def tokenize_and_lemmatize(text: str) -> list[tuple[str, str]]:
    doc = nlp(text)
    return [(token.text, token.lemma_) for token in doc if not token.is_punct and not token.is_space]