# Zentra API wiring

All REST paths live in `paths.ts`; request DTOs are typed in each feature's `api/*Api.ts`.
Contracts confirmed by R2D2 (via Dilan) on 2026-11-02. Response mappers prefer the documented
names and keep loose fallbacks only where response fields are still inferred (marked "inferred").

## Env
| Var | Meaning |
|---|---|
| `VITE_API_BASE_URL` | e.g. `http://localhost:5100`. Empty → mocks. |
| `VITE_HUB_URL` | e.g. `http://localhost:5100/hubs/zentra`. Empty → `${VITE_API_BASE_URL}/hubs/zentra`. |
| `VITE_USE_MOCKS` | `true` forces mocks even with a base URL. |

## Auth
| Method | Path | Body / notes |
|---|---|---|
| POST | `/api/auth/login` | `{email, password, deviceName, devicePlatform, deviceIdentifier}`; `devicePlatform` ∈ `ANDROID_APK \| WEB_DESKTOP \| WEB_MOBILE` (web picks MOBILE/DESKTOP by UA + `max-width:768px`). `deviceIdentifier` = UUID kept in localStorage `zentra-device-id`. → `AuthTokensResponse`. Errors: **401** wrong credentials, **400** domain/argument (server message shown). No 423/429. |
| POST | `/api/auth/refresh-token` | `{accessToken, refreshToken, deviceIdentifier}` → `AuthTokensResponse` (once per 401, deduped) |
| DELETE | `/api/auth/devices/{deviceId}` | Logout when session has `userDeviceId` (revokes only this device). `/auth/devices` uses it per row and loops it for **Cerrar otras sesiones** (every non-current device; never logout-all). On mid-loop failure → error + reload. |
| POST | `/api/auth/logout-all` | 204. Fallback logout when no `userDeviceId`. No single-token logout exists. |
| GET | `/api/auth/devices` | → `AuthDevice[]` via `toAuthDevice` (camel/Pascal). **TODO(swagger) inferred:** `id`(alias `userDeviceId`,`deviceId`), `deviceName`(`name`), `devicePlatform`(`platform`; `ANDROID_APK\|WEB_DESKTOP\|WEB_MOBILE` or `web\|android` → `android\|web-mobile\|web-desktop`), `lastSeenAt`(`lastSeenAtUtc`,`lastUsedAt`,`lastActivityAt`,`updatedAt`,`createdAt`), `ip`(`ipAddress`,`lastIp`), `deviceIdentifier`, `isCurrent`. Accepts bare array or `{items}`. `current` = `id === session.userDeviceId` ‖ `deviceIdentifier === session.deviceIdentifier` ‖ `isCurrent`. Used by `/auth/devices`. |
| POST | `/api/auth/devices` | register (not used by UI) |
| GET | `/api/auth/notifications/unread` | `RealtimeNotificationResponse[]` (field names inferred) |
| PATCH | `/api/auth/notifications/{notificationId}/read` | on banner dismiss |

## Budgets
| Method | Path | Body / notes |
|---|---|---|
| POST | `/api/budgets/periods/open-or-get` | `{year, month, dailyMaxWorkMinutes: 480}` → 200/201 **MonthlyPeriodDashboardResponse**. Period id/year/month derived from it (dates from year/month; status OPEN). |
| GET | `/api/budgets/periods/{year}/{month}/dashboard` | `MonthlyPeriodDashboardResponse` (Home/Budget refetch) |
| GET | `/api/budgets/periods/{periodId}/incomes` | `PeriodIncomeSourceResponse[]` |
| POST | `/api/budgets/periods/incomes` | `{monthlyPeriodId, targetAccountId, sourceName, expectedAmount, expectedDay}` — form has no account picker yet → first non-credit account |
| PATCH | `/api/budgets/periods/incomes/{incomeId}/confirm` | (path only) |
| GET | `/api/budgets/periods/{periodId}/category-budgets` | category detail |
| POST | `/api/budgets/category-budgets/upsert` | **assumed** `{monthlyPeriodId, categoryId, initialAssignedLimit, alertThresholdPercent?}` → CategoryBudgetStatusResponse (confirm Swagger) |
| POST | `/api/budgets/reallocations` | `{monthlyPeriodId, fromCategoryBudgetId, toCategoryBudgetId, movedAmount}` |
| GET | `/api/budgets/periods/{periodId}/daily-snapshots` | `DailySafeToSpendResponse[]` |
| POST | `/api/budgets/periods/{periodId}/daily-snapshots/recalculate` | exists (exact route assumed by REST style) |

## Transactions / catalogs
| Method | Path | Body / notes |
|---|---|---|
| GET | `/api/transactions/periods/{periodId}` | `TransactionResponse[]` (prefers `totalAmount`, `isInflow`, `occurredAt`, `categorySplits[0]`) |
| POST | `/api/transactions` | `{monthlyPeriodId, financialAccountId, description, totalAmount, isInflow:false, categorySplits:[{categoryId, allocatedAmount}], occurredAt, merchantId?, debtInstallmentId?, savingsGoalId?}` — QuickAdd has no account picker yet → first non-credit account |
| GET | `/api/transactions/mobile-notifications/pending` | `PendingMobileNotificationResponse[]` |
| POST | `/api/transactions/mobile-notifications/reconcile` | `ReconcileMobileNotificationRequest` |
| GET/POST | `/api/catalogs/accounts` | `FinancialAccountResponse[]` |
| GET/DELETE | `/api/catalogs/accounts/{id}` | (path only) |
| GET | `/api/catalogs/account-types` | TODO(swagger) assumed `{code, name}[]` → Spanish labels (Efectivo/Débito/Crédito/Billetera) |
| GET | `/api/catalogs/institutions` | TODO(swagger) assumed `{id, name}[]` |
| GET | `/api/catalogs/category-groups` | TODO(swagger) assumed `{id, name, sortOrder?, categories:[{id, name, iconName?, colorHex?}]}[]` — **nested categories chosen**; no separate categories endpoint consumed |
| GET | `/api/catalogs/merchants` | TODO(swagger) assumed `{id, name, defaultCategoryId?, defaultCategoryName?, institutionId?, institutionName?}[]` |

Catálogos page (`/catalogs`, `features/catalogs`) is read-only; all normalizers accept camelCase/PascalCase.

## Productivity
| Method | Path | Body / notes |
|---|---|---|
| GET | `/api/productivity/planner/{weekMondayDate}` | `WeeklyPlannerBoardResponse` |
| POST | `/api/productivity/planner/schedule` | `{activityId, weekMondayDate, dayOfWeek, listSortOrder, specificStartTime?}` — **dayOfWeek Mon=1 … Sun=7 (0 invalid)**; listSortOrder defaults to end of day |
| POST | `/api/productivity/activities/complete` | `CompleteActivityRequest` |
| GET | `/api/productivity/backlog` | |

## SignalR (`/hubs/zentra`, token via `?access_token=`)
| Event | UI |
|---|---|
| `DailyLimitUpdated` | info banner "Límite diario actualizado" → refetch dashboard |
| `MobilePaymentCaptured` | warn banner "Pago por clasificar" → refetch pending + transactions + dashboard |
| `BudgetThresholdAlert` | warn/danger banner → refetch budgets + dashboard |
| `WeeklyActivitySynced` | ok banner "Tu semana se actualizó" → refetch week |

## Debts & goals (PROVISIONAL — TODO(swagger))
Assumed REST under `/api/debts-and-goals`; mock fallback in `features/debts-and-goals/api`. Normalizers accept camelCase/PascalCase.
| Method | Path | Body / notes |
|---|---|---|
| GET | `/api/debts-and-goals/debt-types` | |
| GET | `/api/debts-and-goals/debts` | `DebtSummary[]` |
| GET | `/api/debts-and-goals/debts/{id}` | `DebtSummary` |
| GET | `/api/debts-and-goals/debts/{id}/installments` | `Installment[]` |
| GET | `/api/debts-and-goals/debts/{id}/credit-card-profile` | `CreditCardProfile` |
| POST | `/api/debts-and-goals/debts/{id}/extra-payments/preview` | `{amount, mode: REDUCE_COUNT\|REDUCE_AMOUNT}` → `ExtraPaymentPreview` |
| POST | `/api/debts-and-goals/debts/{id}/extra-payments` | same body |
| GET | `/api/debts-and-goals/savings-goals` / `{id}` | `SavingsGoal[]` / `SavingsGoal` |

## Simulations (PROVISIONAL — TODO(swagger))
Assumed REST under `/api/simulations`; mock fallback in `features/simulations/api`. Normalizers accept camelCase/PascalCase. Client does no amortization or ratio math; `exceedsHealthyDebtRatio` (>0.30) comes from the API.
| Method | Path | Body / notes |
|---|---|---|
| POST | `/api/simulations/purchase` | `{itemName, price, installments?, monthlyRate?, cashDiscountRate?}` → `PurchaseSimulationResultResponse` (+ assumed UI fields `cashTotal, cashDiscountRate, installmentsCount, monthlyRate, financedTotal, debtToIncomeRatio, healthyDebtRatio, recommended`) |
| ? | `/api/simulations/category-cuts` | listed in BACKEND.md; not consumed yet |
| ? | `/api/simulations/periods` | listed in BACKEND.md; not consumed yet |
| POST | `/api/simulations/payoff` | **invented** `{strategy: SNOWBALL\|AVALANCHE}` → `{strategy, debtFreeDate, totalInterest}` |
