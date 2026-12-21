"""Bundle only the public study materials for editor prefilling."""
import json
from pathlib import Path
import yaml

root = Path(__file__).resolve().parents[2] / "_data"
stories = json.loads((root / "ielts_stories.json").read_text("utf8"))
cards = {}
for part in yaml.safe_load((root / "ielts_speaking.yml").read_text("utf8")):
    for q in part["questions"]:
        key = q["id"]
        card = {field: "\n\n".join(q.get(field) or []) for field in ("answer", "translation", "short")}
        card.update(question=q["question"], zh=q["zh"], cues=q.get("cues", []))
        variant = stories["cards"].get(key)
        if variant:
            lines = [variant["start"], *stories["groups"][variant["group"]]["body"], variant["end"]]
            card.update(story="\n\n".join(x[0] for x in lines), storyZh="\n\n".join(x[1] for x in lines))
        cards[key] = card
Path(__file__).with_name("baseline.json").write_text(json.dumps(cards, ensure_ascii=False), "utf8")
