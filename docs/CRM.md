# Dashboard and CRM

One dashboard, two views. The **admin** runs the business in it. A **client** sees only their own work.

| Section | Admin | Client |
| --- | --- | --- |
| Overview | New enquiries, unpaid invoices, money in this month, projects, meetings | Own projects, invoices, messages, meetings |
| Clients | Client list with progress and unpaid amounts, client page, enquiry pipeline | Not available |
| Projects | Add, edit, tick off steps, delete | Progress, steps, deadline, links |
| Messages | One conversation per project | Same, own projects only |
| Meetings | Schedule, mark done, cancel | See and join |
| Payments | Create invoices, mark paid, cancel, see site purchases | Own invoices (print or PDF) and purchases |
| My Course | Preview of the lessons | Lessons, once enrolled |
| Settings | Details, updates, theme, account security | Same |
| Admin, Recruitment | Reach export, job applications | Not available |

## Who is an admin

`src/lib/server/auth.ts` decides, on the server, on every request: a signed-in person whose
**verified primary** email is the company address in `src/lib/site.ts`, or is listed in `ADMIN_EMAILS`,
or whose Clerk *public* metadata is `{ "role": "admin" }`. `profiles.role` in the database only says who
gets admin notifications. It never gives access.

## How a client gets in

1. Clients → **Add client**, or open an enquiry and choose **Make a client**. Use the email they will sign in with.
2. Add a project for them.
3. Send them the sign-up link yourself (**Copy sign-up link**). The site sends no email.
4. When they sign up and Clerk has verified that email, the waiting client becomes their account.

## Where things live

| What | File |
| --- | --- |
| Checks on everything a browser sends, statuses, invoice numbers, progress | `src/lib/crm/core.ts` |
| Who may see and change what, and every database query | `src/lib/crm/service.ts` |
| Sign-in, same-site check, rate limit, error answers | `src/lib/crm/server.ts` |
| API routes (one line each) | `src/app/api/crm/` |
| Screens | `src/components/crm/`, styles in `src/app/dashboard/crm.css` |
| Tests | `tests/crm.test.ts` |

## Rules worth keeping

- The browser never gets a database key for these tables. Add a function to `service.ts` instead.
- A client asking for someone else's row gets the same "Not found" as for a row that does not exist.
- When a project has steps, its progress is the share of steps done. Without steps, the admin types it.
- An unpaid invoice past its due date *reads* as overdue. Nothing rewrites it.
- A project with invoices can't be deleted.
- These tables have no default ids, so `service.ts` makes one for every insert.
