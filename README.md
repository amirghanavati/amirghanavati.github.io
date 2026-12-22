# Engineering Knowledge Base

دانشنامهٔ دوزبانهٔ مهندسی نرم‌افزار و Go؛ قابل مطالعه در GitHub و سایت شخصی [amirghanavati.github.io](https://amirghanavati.github.io/).

## مسیر مهندسی نرم‌افزار

از [فهرست فارسی](docs/fa/software-engineering/index.md) یا [English learning path](docs/en/software-engineering/index.md) شروع کنید. در سایت، تب **مهندسی نرم‌افزار / Software Engineering** فهرست دسته‌بندی‌شده و وضعیت هر عنوان را نمایش می‌دهد.

1. [Git & Github](docs/fa/software-engineering/git-github.md)
2. [Golang Programing](docs/fa/software-engineering/golang.md)
3. [Api Design & Service Communication Patterns](docs/fa/software-engineering/api-design.md)
4. [Data Structures and Algorithms](docs/fa/software-engineering/data-structures.md)
5. [Sql & Relational Data Modeling](docs/fa/software-engineering/sql-relational-modeling.md)
6. [Data Consistency & Persistence](docs/fa/software-engineering/data-consistency.md)
7. [Software Architecture & Design](docs/fa/software-engineering/software-architecture.md)
8. [Authentication, Authorization & API Security](docs/fa/software-engineering/api-security.md)
9. [Concurrency & Performance](docs/fa/software-engineering/concurrency-performance.md)
10. [Deployment, CI/CD & Observability](docs/fa/software-engineering/devops.md)

صفحه‌های این مسیر فعلاً سرفصل هستند و همگی وضعیت `TODO` دارند. وضعیت نگارش و بازبینی هر عنوان در `zensical.toml` نگه‌داری می‌شود و سایت آن را خودکار در فهرست و صفحهٔ مطلب نمایش می‌دهد.

برای افزودن مطلب، [راهنمای مشارکت](CONTRIBUTING.md) و [قالب مطلب](templates/topic.md) را ببینید.

## Local preview

Build locally with `zensical build --clean --strict`. Run `zensical serve` to preview the site.

Install the same version used by GitHub Actions with `python3 -m pip install zensical==0.1.3`.

## Go content

Add each syllabus topic as a Markdown page under both `docs/en/` and `docs/fa/`, using the same relative path and a localized title. Add the pages to the matching language sections in `zensical.toml` in syllabus order.

Each topic starts as `TODO`. To update both language versions, set its relative path without `.md` in `[project.extra.documentation_status]` to `todo`, `in_progress`, or `done`. Record any course learning percentages under `[project.extra.learning_progress]` using the same topic path and a number from 0 to 100.
