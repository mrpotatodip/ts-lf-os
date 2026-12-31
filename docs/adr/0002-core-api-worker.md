# The API runs in its own Worker

The dashboard Worker renders the screens and serves `/api`. We move the API to `apps/lf-core-api`, a private Worker that the dashboard reaches over a service binding, as elise-os does with `elise-os-api`. This gives both repos one layout, and keeps the database, email and auth secrets out of the Worker that renders screens. The cost is a third Worker to configure and deploy. The website still reads the database itself, so this is not yet the only Worker with database access.
