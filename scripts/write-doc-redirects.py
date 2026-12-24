"""Write static redirects for documentation previously hosted on the central site."""

from html import escape
from pathlib import Path
import tomllib

ROOT = Path(__file__).resolve().parents[1]
ROUTES = Path(__file__).with_name("legacy-doc-routes.txt")
OUTPUT = ROOT / "site"


def main():
    with (ROOT / "zensical.toml").open("rb") as config_file:
        sites = tomllib.load(config_file)["project"]["extra"]["documentation_sites"]

    if not (OUTPUT / "index.html").is_file():
        raise SystemExit("Build the central site before writing redirects.")

    for topic in ROUTES.read_text().splitlines():
        site = sites["software_engineering" if topic.startswith("software-engineering/") else "go"]
        # The old Zensical index pages shared their containing directory's URL.
        topic_path = topic.rsplit("/", 1)[0] if topic.endswith("/index") else topic
        if topic_path == "index":
            topic_path = ""

        for language in ("en", "fa"):
            old_path = f"{language}/{topic_path}".rstrip("/") + "/"
            if language == "en":
                if topic.startswith("software-engineering/"):
                    slug = topic.removeprefix("software-engineering/")
                else:
                    slug = topic
                destination = site if slug in ("index", "course-exercises") or slug.startswith("go-projects/") else site + slug + "/"
            elif topic == "course-exercises" or topic.startswith("go-projects/"):
                destination = site + "fa/"
            elif topic.startswith("software-engineering/"):
                slug = topic.removeprefix("software-engineering/")
                destination = site + "fa/" + (slug + "/" if slug != "index" else "")
            else:
                destination = site + old_path
            target = escape(destination, quote=True)
            page = OUTPUT / old_path / "index.html"
            page.parent.mkdir(parents=True, exist_ok=True)
            page.write_text(
                f"""<!doctype html>
<html lang="{language}">
<meta charset="utf-8">
<title>{'مستندات جابه‌جا شده‌اند' if language == 'fa' else 'Documentation moved'}</title>
<link rel="canonical" href="{target}">
<meta http-equiv="refresh" content="0; url={target}">
<a id="destination" href="{target}">{'رفتن به صفحهٔ جدید' if language == 'fa' else 'Open the new page'}</a>
<script>
  const destination = document.getElementById("destination").href;
  location.replace(destination + location.search + location.hash);
</script>
</html>
""",
                encoding="utf-8",
            )


if __name__ == "__main__":
    main()
