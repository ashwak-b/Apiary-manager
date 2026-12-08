# 🐝 Apiary Manager – Angular Frontend (DS2)

Angular 22 frontend for the **Apiary Manager** Spring Boot REST API built in DS1.

## 1. Business context

A beekeeping company manages its **beekeepers**, their **apiaries** (bee yards) and the **hives** placed in each apiary.
Each apiary is surrounded by **flora** (plants that bloom in a given season). Beekeepers regularly **inspect** hives
(health level GOOD / FAIR / POOR) and **harvest** honey (quantity in kg and honey type).

| Entity | Main fields | Relations |
|---|---|---|
| Beekeeper | fullName, email (unique), phone | 1 beekeeper → N apiaries |
| Flora | name (unique), bloomingSeason (SPRING…WINTER) | N ↔ N apiaries |
| Apiary | name, location | belongs to 1 beekeeper, N flora, N hives |
| Hive | code (unique), status (ACTIVE, WEAK, QUEENLESS, DEAD), installDate | belongs to 1 apiary |
| Inspection | inspectionDate, healthLevel, notes | belongs to 1 hive |
| Harvest | harvestDate, quantityKg, honeyType | belongs to 1 hive |

Backend business rules, also enforced in the UI:
- A **DEAD** hive cannot be inspected or harvested. Dead hives are left out of the hive dropdown in those forms.
- A **POOR** inspection on an **ACTIVE** hive automatically turns the hive **WEAK**. The form warns the user before saving.
- The hive of an existing inspection or harvest cannot be changed (the backend ignores it), so the field is locked in edit mode.
- A record that is still referenced (for example, a beekeeper who still owns apiaries) cannot be deleted. The server returns 409, and the UI shows a clear message.

## 2. Angular routes (`src/app/app.routes.ts`)

| URL | Component | View |
|---|---|---|
| `/` | `Home` | Dashboard (counters + hives not inspected for 30 days) |
| `/beekeepers` · `/beekeepers/new` · `/beekeepers/:id` · `/beekeepers/:id/edit` | `BeekeeperList` · `BeekeeperForm` · `BeekeeperDetails` · `BeekeeperForm` | list · add · details · edit |
| `/flora` · `/flora/new` · `/flora/:id` · `/flora/:id/edit` | `FloraList` · `FloraForm` · `FloraDetails` | list · add · details · edit |
| `/apiaries` · `/apiaries/new` · `/apiaries/:id` · `/apiaries/:id/edit` | `ApiaryList` · `ApiaryForm` · `ApiaryDetails` | list · add · details · edit |
| `/hives` · `/hives/new` · `/hives/:id` · `/hives/:id/edit` | `HiveList` · `HiveForm` · `HiveDetails` | list · add · details · edit |
| `/inspections` · `/inspections/new` · `/inspections/:id` · `/inspections/:id/edit` | `InspectionList` · `InspectionForm` · `InspectionDetails` | list · add · details · edit |
| `/harvests` · `/harvests/new` · `/harvests/:id` · `/harvests/:id/edit` | `HarvestList` · `HarvestForm` · `HarvestDetails` | list · add · details · edit |
| `**` | `NotFound` | 404 page |

The same form component is used for **add** and **edit**: if the route has an `:id`, the form loads the record and switches to edit mode.
Optional query parameters pre-select a parent: `/hives/new?apiaryId=1`, `/inspections/new?hiveId=3`, `/harvests/new?hiveId=3`.

## 3. Backend connection configuration

| Item | Value |
|---|---|
| Backend URL | `http://localhost:8082` (`server.port=8082` in `application.properties`) |
| Base API path used by Angular | `/api` → `src/environments/environment.ts` |
| Dev proxy | `proxy.conf.json` forwards `/api/**` to `http://localhost:8082` |
| Proxy activation | `angular.json` → `serve.options.proxyConfig` (applied automatically by `ng serve`) |

The backend has **no CORS configuration**. Instead of changing it, the Angular dev server acts as a proxy: the browser
only talks to `http://localhost:4200`, which forwards `/api` calls to Spring Boot. If the backend port changes,
update only `target` in `proxy.conf.json`.

### REST endpoints consumed

| Service | Endpoints |
|---|---|
| `BeekeeperService` | `GET/POST /api/beekeepers`, `GET/PUT/DELETE /api/beekeepers/{id}` |
| `FloraService` | `GET/POST /api/flora`, `GET/PUT/DELETE /api/flora/{id}` |
| `ApiaryService` | CRUD `/api/apiaries` + `PUT /api/apiaries/{id}/flora/{floraId}` + `GET /api/apiaries/flora/{name}` |
| `HiveService` | CRUD `/api/hives` + `GET /api/hives/status/{status}` + `GET /api/hives/not-inspected?since=` |
| `InspectionService` | CRUD `/api/inspections` + `GET /api/inspections/hive/{hiveId}` |
| `HarvestService` | CRUD `/api/harvests` + `GET /api/harvests/between?start=&end=` + `GET /api/harvests/total/apiary/{id}` |

Dates are exchanged as `yyyy-MM-dd` strings (Java `LocalDate`), and enums as their constant names (`"ACTIVE"`, `"SPRING"`…).
Relations are sent as nested objects, exactly like the JPA entities, e.g. `{ "code": "H-001", "status": "ACTIVE", "apiary": { "id": 1, ... } }`.

## 4. Running the project

```bash
# 1. Backend (MySQL running, database apiary_db)
cd apiary-manager
./mvnw spring-boot:run            # http://localhost:8082

# 2. Frontend
cd apiary-manager-frontend
npm install
npm start                         # = ng serve (with the proxy) -> http://localhost:4200
```

Data must be created in this order (because of the relations): Beekeeper → Flora → Apiary → Hive → Inspection / Harvest.

## 5. Project structure

```
src/app/
├─ components/
│  ├─ beekeeper/   beekeeper-list/ beekeeper-form/ beekeeper-details/
│  ├─ flora/       flora-list/ flora-form/ flora-details/
│  ├─ apiary/      apiary-list/ apiary-form/ apiary-details/
│  ├─ hive/        hive-list/ hive-form/ hive-details/ hive-card/        (hive-card = child component)
│  ├─ inspection/  inspection-list/ inspection-form/ inspection-details/
│  ├─ harvest/     harvest-list/ harvest-form/ harvest-details/ harvest-summary/   (child)
│  ├─ shared/      alert/ status-badge/                                    (reusable children)
│  ├─ home/  not-found/
├─ model/       beekeeper.ts flora.ts apiary.ts hive.ts inspection.ts harvest.ts
├─ service/     one service per entity + api-error.ts (HTTP error handling) + notification.service.ts
├─ pipe/        enum-label.pipe.ts  weight.pipe.ts                         (custom pipes)
├─ validator/   form-utils.ts                                              (custom validators)
├─ app.routes.ts  app.config.ts  app.ts  app.html
```

## 6. Where each required concept is implemented

| Requirement | Where |
|---|---|
| **Routing** | `app.routes.ts`, `routerLink`, `routerLinkActive` (navbar), `Router.navigate()` after save/delete, `ActivatedRoute` (`:id`, query params), wildcard `**` |
| **Interpolation** | everywhere, e.g. `{{ b.fullName }}`, `{{ filtered().length }}` |
| **Property binding** | `[routerLink]`, `[disabled]="saving()"`, `[hive]="h"`, `[max]="today"`, `[class.invalid]`, `[ngValue]` |
| **Event binding** | `(click)="remove(b)"`, `(ngSubmit)="submit()"`, `(ngModelChange)="load()"`, `(change)`, child outputs |
| **Two-way binding** | `[(ngModel)]="search"` in every list, `[(ngModel)]="start"/"end"` (harvest period), `[(ngModel)]="floraToLink"` |
| **@if / @for** | all templates (`@if (loading())`, `@for (h of hives(); track h.id)`, `@empty`) |
| **Attribute directives** | `[ngClass]` (status-badge, alert, hive-card), `[ngStyle]` (inspection-list: POOR rows in bold) |
| **@Input / @Output / EventEmitter** | `HiveCard`: `@Input hive/selected/busy`, `@Output selectedChange/deleteRequested` handled by parent `HiveList`. `Alert`: `@Input message`, `@Output dismissed`. `HarvestSummary` and `StatusBadge`: `@Input` |
| **Built-in pipes** | `date`, `uppercase`, `lowercase`, `titlecase`, `number` |
| **Custom pipes** | `enumLabel` (`QUEENLESS` → `Queenless`), `weight` (`1530` → `1.53 t`, `12.5` → `12.50 kg`) |
| **ngOnInit** | every page: loads data when the component is initialised (not in the constructor) |
| **ngOnChanges** | `StatusBadge` recomputes its CSS class when `value` changes. `HarvestSummary` recomputes totals when the parent passes a new array. `Alert` restarts its auto-dismiss timer for each new message |
| **ngOnDestroy** | details pages unsubscribe from `route.paramMap` (the component is reused when only `:id` changes). `Alert` clears its pending `setTimeout` |
| **Forms + validation** | Reactive forms. `required`, `minLength`, `maxLength`, `email`, `pattern`, `min`, `max` + custom `pastOrPresent()` and `notBlank()` mirroring `@PastOrPresent` / `@NotBlank`. Messages under each field. Server validation errors (`400` field map) are copied onto the matching control |
| **HttpClient services** | `service/*.service.ts`, one per entity, all CRUD methods + the 6 custom queries |
| **HTTP error handling** | `service/api-error.ts` turns any `HttpErrorResponse` into a readable message: server down (status 0), 404 *not found*, 400 validation, 409 duplicate/referenced. Lists only remove an item **after** the backend confirms the delete. Forms keep the user's input and re-enable the button on error. Details/edit pages show a "does not exist" state on 404 |

`ngDoCheck` is deliberately **not** used: it runs on every change-detection cycle, and here all data changes are
immutable (a new array or object is created), so `ngOnChanges` is enough and cheaper.

## 7. Technical notes

- Angular 22 is **zoneless** and uses **OnPush** change detection by default, so all state that changes after an HTTP call is stored in **signals** (`signal()`, `.set()`, `.update()`). That is what refreshes the view.
- `NonNullableFormBuilder` gives typed form values (`form.getRawValue()`).
