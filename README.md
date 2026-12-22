# Amirreza Ghanavati

[Central website](https://amirghanavati.github.io/) linking to the repositories for independent bilingual documentation.

- Go lessons and worked exercises. [Website](https://amirghanavati.github.io/go-knowledge-base/en/) · [Repository](https://github.com/amirghanavati/go-knowledge-base)
- Software engineering learning path. [Website](https://amirghanavati.github.io/software-engineering/en/software-engineering/) · [Repository](https://github.com/amirghanavati/software-engineering)

Documentation card destinations are configured in `zensical.toml` and displayed by `overrides/partials/site-home.html`.

## Local preview

```sh
python3 -m pip install zensical==0.1.3
zensical build --clean --strict
python3 scripts/write-doc-redirects.py
```

GitHub Actions uses the same steps before publishing the site. The redirect script preserves links to the old documentation paths.
