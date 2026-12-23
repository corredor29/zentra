CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- MÓDULO 0: IDENTIDAD, SEGURIDAD JWT, DISPOSITIVOS Y SIGNALR (5 Tablas)
-- ============================================================================

-- 1. Usuarios del Sistema
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    preferred_currency VARCHAR(10) NOT NULL DEFAULT 'COP',
    timezone_id VARCHAR(60) NOT NULL DEFAULT 'America/Bogota',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Dispositivos Vinculados (Tu POCO F9 Pro, tu PC, etc.)
CREATE TABLE user_devices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_name VARCHAR(100) NOT NULL, -- Ej: "POCO F9 Pro", "Lenovo LOQ Web"
    device_platform VARCHAR(30) NOT NULL CHECK (device_platform IN ('ANDROID_APK', 'WEB_DESKTOP', 'WEB_MOBILE')),
    device_identifier VARCHAR(150) NOT NULL, -- Android ID o Fingerprint
    webhook_secret_hash VARCHAR(255) NULL, -- Para autenticar el NotificationListener en 2do plano
    is_authorized BOOLEAN NOT NULL DEFAULT TRUE,
    last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_user_device_identifier UNIQUE (user_id, device_identifier)
);

-- 3. Historial y Rotación de Refresh Tokens (JWT)
CREATE TABLE user_refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    user_device_id UUID NOT NULL REFERENCES user_devices(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    jwt_id VARCHAR(100) NOT NULL, -- JTI del Access Token asociado
    expires_at TIMESTAMPTZ NOT NULL,
    is_revoked BOOLEAN NOT NULL DEFAULT FALSE,
    replaced_by_token_hash VARCHAR(255) NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Conexiones Activas del Hub de SignalR (WebSockets en Tiempo Real)
CREATE TABLE signalr_connections (
    connection_id VARCHAR(120) PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    user_device_id UUID NULL REFERENCES user_devices(id) ON DELETE SET NULL,
    connected_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Bandeja de Notificaciones y Eventos Empujados por SignalR
CREATE TABLE realtime_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL, -- Ej: 'DAILY_LIMIT_UPDATED', 'BUDGET_ALERT_80', 'PAYMENT_CAPTURED', 'DEBT_DUE_SOON'
    title VARCHAR(120) NOT NULL,
    message VARCHAR(300) NOT NULL,
    reference_entity_id UUID NULL, -- ID de la Transacción, Presupuesto, Deuda o Actividad asociada
    is_delivered_via_signalr BOOLEAN NOT NULL DEFAULT FALSE,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    read_at TIMESTAMPTZ NULL
);

-- ============================================================================
-- MÓDULO 1: CATÁLOGOS BASE, INSTITUCIONES, CUENTAS Y COMERCIOS (5 Tablas)
-- ============================================================================

-- 6. Tipos de Cuenta (Efectivo, Billetera Digital, Cuenta Bancaria, Tarjeta Crédito)
CREATE TABLE account_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(30) NOT NULL UNIQUE,
    name VARCHAR(60) NOT NULL UNIQUE,
    allows_negative_balance BOOLEAN NOT NULL DEFAULT FALSE
);

-- 7. Instituciones Financieras (Nequi, Bancolombia, Nu, Daviplata, Efectivo)
CREATE TABLE financial_institutions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(80) NOT NULL UNIQUE,
    android_package_name VARCHAR(120) NULL UNIQUE -- Ej: "com.nequi.MobileApp"
);

-- 8. Cuentas Financieras por Usuario
CREATE TABLE financial_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_type_id UUID NOT NULL REFERENCES account_types(id) ON DELETE RESTRICT,
    institution_id UUID NOT NULL REFERENCES financial_institutions(id) ON DELETE RESTRICT,
    name VARCHAR(80) NOT NULL,
    initial_balance NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_user_account_name UNIQUE (user_id, name)
);

-- 9. Grupos Macro de Categorías (Necesidades, Deseos, Ahorro/Deuda)
CREATE TABLE category_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(60) NOT NULL UNIQUE,
    suggested_income_percentage NUMERIC(5, 2) NOT NULL CHECK (suggested_income_percentage BETWEEN 0 AND 100),
    is_cuttable_in_simulator BOOLEAN NOT NULL DEFAULT FALSE
);

-- 10. Catálogo de Comercios Frecuentes del Usuario (Para auto-categorizar pagos del APK)
CREATE TABLE merchants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(120) NOT NULL,
    default_category_id UUID NULL,
    CONSTRAINT uq_user_merchant_name UNIQUE (user_id, name)
);

-- ============================================================================
-- MÓDULO 2: PRESUPUESTO MENSUAL, REAJUSTES Y TOPE DIARIO (6 Tablas)
-- ============================================================================

-- 11. Categorías de Gasto por Usuario
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_group_id UUID NOT NULL REFERENCES category_groups(id) ON DELETE RESTRICT,
    name VARCHAR(80) NOT NULL,
    color_hex VARCHAR(7) NOT NULL DEFAULT '#3B82F6',
    icon_name VARCHAR(50) NOT NULL DEFAULT 'tag',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_user_category_name UNIQUE (user_id, name)
);

ALTER TABLE merchants 
ADD CONSTRAINT fk_merchants_default_category 
FOREIGN KEY (default_category_id) REFERENCES categories(id) ON DELETE SET NULL;

-- 12. Periodos Mensuales por Usuario
CREATE TABLE monthly_periods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    year INT NOT NULL,
    month INT NOT NULL CHECK (month BETWEEN 1 AND 12),
    daily_max_work_minutes INT NOT NULL DEFAULT 480,
    is_closed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_user_period_year_month UNIQUE (user_id, year, month)
);

-- 13. Fuentes de Ingreso Esperadas en el Mes
CREATE TABLE period_income_sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    monthly_period_id UUID NOT NULL REFERENCES monthly_periods(id) ON DELETE CASCADE,
    target_account_id UUID NOT NULL REFERENCES financial_accounts(id) ON DELETE RESTRICT,
    source_name VARCHAR(100) NOT NULL,
    expected_amount NUMERIC(12, 2) NOT NULL CHECK (expected_amount > 0),
    expected_day INT NOT NULL CHECK (expected_day BETWEEN 1 AND 31),
    is_confirmed BOOLEAN NOT NULL DEFAULT FALSE
);

-- 14. Presupuesto Asignado por Categoría en el Mes
CREATE TABLE category_budgets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    monthly_period_id UUID NOT NULL REFERENCES monthly_periods(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    initial_assigned_limit NUMERIC(12, 2) NOT NULL CHECK (initial_assigned_limit >= 0),
    alert_threshold_percent INT NOT NULL DEFAULT 80 CHECK (alert_threshold_percent BETWEEN 1 AND 100),
    CONSTRAINT uq_monthly_category_budget UNIQUE (monthly_period_id, category_id)
);

-- 15. Reasignaciones de Presupuesto entre Categorías
CREATE TABLE budget_reallocations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    from_category_budget_id UUID NOT NULL REFERENCES category_budgets(id) ON DELETE CASCADE,
    to_category_budget_id UUID NOT NULL REFERENCES category_budgets(id) ON DELETE CASCADE,
    moved_amount NUMERIC(12, 2) NOT NULL CHECK (moved_amount > 0),
    reason VARCHAR(150) NOT NULL,
    reallocated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_different_budgets CHECK (from_category_budget_id <> to_category_budget_id)
);

-- 16. Historial Diario del Tope de Gasto (Safe-to-Spend)
CREATE TABLE daily_spending_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    monthly_period_id UUID NOT NULL REFERENCES monthly_periods(id) ON DELETE CASCADE,
    snapshot_date DATE NOT NULL,
    calculated_daily_limit NUMERIC(12, 2) NOT NULL,
    actual_spent_that_day NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    committed_in_planner NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    CONSTRAINT uq_period_snapshot_date UNIQUE (monthly_period_id, snapshot_date)
);

-- ============================================================================
-- MÓDULO 3: DEUDAS, PERFILES DE TARJETAS, CUOTAS Y METAS DE COMPRA (6 Tablas)
-- ============================================================================

-- 17. Tipos de Deuda
CREATE TABLE debt_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(30) NOT NULL UNIQUE,
    name VARCHAR(60) NOT NULL UNIQUE,
    requires_amortization_schedule BOOLEAN NOT NULL DEFAULT TRUE
);

-- 18. Entidad Maestra de Deudas por Usuario
CREATE TABLE debts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    debt_type_id UUID NOT NULL REFERENCES debt_types(id) ON DELETE RESTRICT,
    creditor_name VARCHAR(120) NOT NULL,
    principal_amount NUMERIC(12, 2) NOT NULL CHECK (principal_amount > 0),
    interest_rate_monthly NUMERIC(5, 2) NOT NULL DEFAULT 0.00 CHECK (interest_rate_monthly >= 0),
    is_settled BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 19. Perfil Exclusivo para Tarjetas de Crédito
CREATE TABLE credit_card_profiles (
    debt_id UUID PRIMARY KEY REFERENCES debts(id) ON DELETE CASCADE,
    financial_account_id UUID NOT NULL UNIQUE REFERENCES financial_accounts(id) ON DELETE RESTRICT,
    credit_limit NUMERIC(12, 2) NOT NULL CHECK (credit_limit > 0),
    billing_cutoff_day INT NOT NULL CHECK (billing_cutoff_day BETWEEN 1 AND 31),
    payment_due_day INT NOT NULL CHECK (payment_due_day BETWEEN 1 AND 31)
);

-- 20. Cronograma de Cuotas Individuales
CREATE TABLE debt_installments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    debt_id UUID NOT NULL REFERENCES debts(id) ON DELETE CASCADE,
    installment_number INT NOT NULL CHECK (installment_number >= 1),
    due_date DATE NOT NULL,
    principal_portion NUMERIC(12, 2) NOT NULL CHECK (principal_portion >= 0),
    interest_portion NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (interest_portion >= 0),
    is_paid BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT uq_installment_per_debt UNIQUE (debt_id, installment_number)
);

-- 21. Metas de Compra / Wishlist por Usuario
CREATE TABLE savings_goals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    holding_account_id UUID NOT NULL REFERENCES financial_accounts(id) ON DELETE RESTRICT,
    item_name VARCHAR(150) NOT NULL,
    total_target_cost NUMERIC(12, 2) NOT NULL CHECK (total_target_cost > 0),
    desired_purchase_date DATE NOT NULL,
    priority_order INT NOT NULL DEFAULT 1,
    is_achieved BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 22. Hitos / Etapas de una Meta de Compra
CREATE TABLE savings_goal_milestones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    savings_goal_id UUID NOT NULL REFERENCES savings_goals(id) ON DELETE CASCADE,
    milestone_name VARCHAR(80) NOT NULL,
    target_amount NUMERIC(12, 2) NOT NULL CHECK (target_amount > 0),
    reached_at TIMESTAMPTZ NULL
);

-- ============================================================================
-- MÓDULO 4: LA CALCULADORA Y SIMULADOR FINANCIERO EN 4FN (3 Tablas)
-- ============================================================================

-- 23. Escenarios Simulados en la Calculadora
CREATE TABLE simulation_scenarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    monthly_period_id UUID NOT NULL REFERENCES monthly_periods(id) ON DELETE CASCADE,
    title VARCHAR(120) NOT NULL,
    target_amount NUMERIC(12, 2) NOT NULL CHECK (target_amount > 0),
    simulated_months INT NOT NULL CHECK (simulated_months >= 1),
    required_monthly_saving NUMERIC(12, 2) NOT NULL,
    is_viable_without_cuts BOOLEAN NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 24. Parámetros de Entrada de la Simulación
CREATE TABLE simulation_parameter_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scenario_id UUID NOT NULL REFERENCES simulation_scenarios(id) ON DELETE CASCADE,
    parameter_key VARCHAR(60) NOT NULL,
    parameter_numeric_value NUMERIC(12, 2) NOT NULL,
    CONSTRAINT uq_scenario_param UNIQUE (scenario_id, parameter_key)
);

-- 25. Recortes Sugeridos por la Calculadora sobre Categorías Reales
CREATE TABLE simulation_category_cuts (
    scenario_id UUID NOT NULL REFERENCES simulation_scenarios(id) ON DELETE CASCADE,
    category_budget_id UUID NOT NULL REFERENCES category_budgets(id) ON DELETE CASCADE,
    suggested_cut_amount NUMERIC(12, 2) NOT NULL CHECK (suggested_cut_amount > 0),
    PRIMARY KEY (scenario_id, category_budget_id)
);

-- ============================================================================
-- MÓDULO 5: TRANSACCIONES ATÓMICAS Y LECTOR DE NOTIFICACIONES DEL APK (6 Tablas)
-- ============================================================================

-- 26. Movimiento Financiero Puro
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    monthly_period_id UUID NOT NULL REFERENCES monthly_periods(id) ON DELETE RESTRICT,
    financial_account_id UUID NOT NULL REFERENCES financial_accounts(id) ON DELETE RESTRICT,
    merchant_id UUID NULL REFERENCES merchants(id) ON DELETE SET NULL,
    description VARCHAR(200) NOT NULL,
    total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount > 0),
    is_inflow BOOLEAN NOT NULL DEFAULT FALSE,
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 27. Distribución del Gasto en Categorías (Split Transactions)
CREATE TABLE transaction_category_splits (
    transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    allocated_amount NUMERIC(12, 2) NOT NULL CHECK (allocated_amount > 0),
    PRIMARY KEY (transaction_id, category_id)
);

-- 28. Aplicación de una Transacción al Pago de una Cuota de Deuda
CREATE TABLE transaction_debt_settlements (
    transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
    debt_installment_id UUID NOT NULL REFERENCES debt_installments(id) ON DELETE RESTRICT,
    amount_applied NUMERIC(12, 2) NOT NULL CHECK (amount_applied > 0),
    PRIMARY KEY (transaction_id, debt_installment_id)
);

-- 29. Aplicación de una Transacción a una Meta de Compra
CREATE TABLE transaction_goal_deposits (
    transaction_id UUID PRIMARY KEY REFERENCES transactions(id) ON DELETE CASCADE,
    savings_goal_id UUID NOT NULL REFERENCES savings_goals(id) ON DELETE RESTRICT
);

-- 30. Reglas Regex para leer Notificaciones Bancarias en el POCO F9 Pro
CREATE TABLE notification_parser_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id UUID NOT NULL REFERENCES financial_institutions(id) ON DELETE CASCADE,
    rule_name VARCHAR(80) NOT NULL,
    regex_amount_pattern VARCHAR(250) NOT NULL,
    regex_merchant_pattern VARCHAR(250) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 31. Bandeja de Notificaciones Bancarias Capturadas por el APK
CREATE TABLE mobile_notification_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_device_id UUID NOT NULL REFERENCES user_devices(id) ON DELETE CASCADE,
    matched_rule_id UUID NULL REFERENCES notification_parser_rules(id) ON DELETE SET NULL,
    raw_notification_text TEXT NOT NULL,
    extracted_amount NUMERIC(12, 2) NOT NULL,
    extracted_merchant_name VARCHAR(150) NOT NULL,
    is_reconciled BOOLEAN NOT NULL DEFAULT FALSE,
    generated_transaction_id UUID NULL UNIQUE REFERENCES transactions(id) ON DELETE SET NULL,
    captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- MÓDULO 6: PRODUCTIVIDAD, PLANIFICADOR SEMANAL Y TIEMPO (7 Tablas)
-- ============================================================================

-- 32. Etiquetas de Actividades por Usuario
CREATE TABLE activity_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    color_hex VARCHAR(7) NOT NULL DEFAULT '#6366F1',
    CONSTRAINT uq_user_tag_name UNIQUE (user_id, name)
);

-- 33. Entidad Base de la Actividad (Backlog o Semana)
CREATE TABLE activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(180) NOT NULL,
    detailed_notes TEXT NOT NULL DEFAULT '',
    estimated_duration_minutes INT NOT NULL DEFAULT 30 CHECK (estimated_duration_minutes > 0),
    cognitive_load_level INT NOT NULL DEFAULT 2 CHECK (cognitive_load_level BETWEEN 1 AND 3),
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ NULL
);

-- 34. Subtareas / Checklist interno
CREATE TABLE activity_subtasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    activity_id UUID NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
    step_order INT NOT NULL DEFAULT 1,
    description VARCHAR(150) NOT NULL,
    is_done BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT uq_subtask_order UNIQUE (activity_id, step_order)
);

-- 35. Asignación de la Actividad a un Día de la Semana (Lunes a Domingo)
CREATE TABLE activity_schedules (
    activity_id UUID PRIMARY KEY REFERENCES activities(id) ON DELETE CASCADE,
    week_monday_date DATE NOT NULL,
    day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 1 AND 7),
    list_sort_order INT NOT NULL DEFAULT 1,
    specific_start_time TIME NULL
);

-- 36. Sesiones de Tiempo Real Dedicado (Pomodoro / Time Tracking)
CREATE TABLE activity_time_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    activity_id UUID NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
    started_at TIMESTAMPTZ NOT NULL,
    ended_at TIMESTAMPTZ NOT NULL,
    actual_minutes INT NOT NULL CHECK (actual_minutes > 0)
);

-- 37. Puente Financiero: Actividades de la Semana con Costo o Pago de Cuota
CREATE TABLE activity_financial_commitments (
    activity_id UUID PRIMARY KEY REFERENCES activities(id) ON DELETE CASCADE,
    budget_category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    reserved_amount NUMERIC(12, 2) NOT NULL CHECK (reserved_amount > 0),
    linked_debt_installment_id UUID NULL REFERENCES debt_installments(id) ON DELETE SET NULL,
    executed_transaction_id UUID NULL UNIQUE REFERENCES transactions(id) ON DELETE SET NULL
);

-- 38. Relación Muchos-a-Muchos entre Actividades y Etiquetas
CREATE TABLE activity_tag_assignments (
    activity_id UUID NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES activity_tags(id) ON DELETE CASCADE,
    PRIMARY KEY (activity_id, tag_id)
);

-- ============================================================================
-- ÍNDICES ESTRATÉGICOS DE ALTO RENDIMIENTO (NPGSQL)
-- ============================================================================
CREATE INDEX idx_tx_period_date ON transactions(monthly_period_id, occurred_at DESC);
CREATE INDEX idx_notif_device_unreconciled ON mobile_notification_logs(user_device_id, is_reconciled) WHERE is_reconciled = FALSE;
CREATE INDEX idx_realtime_notif_unread ON realtime_notifications(user_id, is_read, created_at DESC) WHERE is_read = FALSE;
CREATE INDEX idx_signalr_user_connections ON signalr_connections(user_id);
CREATE INDEX idx_schedule_week_day ON activity_schedules(week_monday_date, day_of_week, list_sort_order);
CREATE INDEX idx_installments_unpaid ON debt_installments(due_date) WHERE is_paid = FALSE;