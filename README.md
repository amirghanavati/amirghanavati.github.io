# Engineering Knowledge Base

دانشنامهٔ دوزبانهٔ مهندسی نرم‌افزار و Go؛ قابل مطالعه در GitHub و سایت شخصی [amirghanavati.github.io](https://amirghanavati.github.io/).

## مسیر مهندسی نرم‌افزار

از [English learning path](docs/en/software-engineering/index.md) یا [فهرست فارسی](docs/fa/software-engineering/index.md) شروع کنید. در سایت، تب **Software Engineering** فهرست دسته‌بندی‌شده و وضعیت هر عنوان را نمایش می‌دهد.

1. [Git & GitHub](docs/en/software-engineering/git-github.md)
2. [Golang Programming](docs/en/software-engineering/golang.md)
3. [API Design & Service Communication Patterns](docs/en/software-engineering/api-design.md)
4. [Data Structures and Algorithms](docs/en/software-engineering/data-structures.md)
5. [SQL & Relational Data Modeling](docs/en/software-engineering/sql-relational-modeling.md)
6. [Data Consistency & Persistence](docs/en/software-engineering/data-consistency.md)
7. [Software Architecture & Design](docs/en/software-engineering/software-architecture.md)
8. [Authentication, Authorization & API Security](docs/en/software-engineering/api-security.md)
9. [Concurrency & Performance](docs/en/software-engineering/concurrency-performance.md)
10. [Deployment, CI/CD & Observability](docs/en/software-engineering/devops.md)

صفحه‌های این مسیر فعلاً سرفصل هستند و همگی وضعیت `TODO` دارند. وضعیت نگارش و بازبینی هر عنوان در `zensical.toml` نگه‌داری می‌شود و سایت آن را خودکار در فهرست و صفحهٔ مطلب نمایش می‌دهد.

برای افزودن مطلب، [راهنمای مشارکت](CONTRIBUTING.md) و [قالب مطلب](templates/topic.md) را ببینید.

## Local preview

Build locally with `zensical build --clean --strict`. Run `zensical serve` to preview the site.

Install the same version used by GitHub Actions with `python3 -m pip install zensical==0.1.3`.

## Go content

Add each syllabus topic as a Markdown page under both `docs/en/` and `docs/fa/`, using the same relative path and a localized title. Add the pages to the matching language sections in `zensical.toml` in syllabus order.

Each topic starts as `TODO`. To update both language versions, set its relative path without `.md` in `[project.extra.documentation_status]` to `todo`, `in_progress`, or `done`. Record any course learning percentages under `[project.extra.learning_progress]` using the same topic path and a number from 0 to 100.
