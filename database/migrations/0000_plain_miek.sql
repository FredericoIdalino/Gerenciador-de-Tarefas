-- ============================================
-- SETUP COMPLETO DO BANCO DE DADOS - SUPABASE
-- ============================================
-- Execute este SQL no SQL Editor do Supabase
-- Este script cria todas as tabelas necessárias para o projeto completo

-- ============================================
-- 1. TABELA DE USUÁRIOS
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT,
  email TEXT NOT NULL UNIQUE,
  email_verified TIMESTAMP,
  image TEXT,
  password TEXT, -- Hash da senha (bcrypt)
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);

-- ============================================
-- 2. TABELA DE TASKS
-- ============================================
CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done')),
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  due_date TIMESTAMP,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at);
CREATE INDEX IF NOT EXISTS idx_tasks_user_status ON tasks(user_id, status); -- Para queries combinadas

-- ============================================
-- 3. TABELAS DO NEXTAUTH v5
-- ============================================

-- Tabela de contas (para OAuth providers)
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  provider TEXT NOT NULL,
  provider_account_id TEXT NOT NULL,
  refresh_token TEXT,
  access_token TEXT,
  expires_at INTEGER,
  token_type TEXT,
  scope TEXT,
  id_token TEXT,
  session_state TEXT,
  UNIQUE(provider, provider_account_id)
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_accounts_user_id ON accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_accounts_provider ON accounts(provider);

-- Tabela de sessões
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  session_token TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires TIMESTAMP NOT NULL
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_session_token ON sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires);

-- Tabela de tokens de verificação (para recuperação de senha)
CREATE TABLE IF NOT EXISTS verification_tokens (
  identifier TEXT NOT NULL,
  token TEXT NOT NULL,
  expires TIMESTAMP NOT NULL,
  PRIMARY KEY (identifier, token)
);

-- Índice para expiração
CREATE INDEX IF NOT EXISTS idx_verification_tokens_expires ON verification_tokens(expires);

-- ============================================
-- 4. FUNÇÕES ÚTEIS (OPCIONAL)
-- ============================================

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para atualizar updated_at automaticamente
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 5. POLÍTICAS RLS (Row Level Security) - OPCIONAL
-- ============================================
-- Descomente se quiser usar RLS do Supabase

-- Habilitar RLS nas tabelas
-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Política: usuários só veem suas próprias tasks
-- CREATE POLICY "Users can view own tasks" ON tasks
--   FOR SELECT USING (auth.uid()::text = user_id);

-- Política: usuários só criam tasks para si mesmos
-- CREATE POLICY "Users can insert own tasks" ON tasks
--   FOR INSERT WITH CHECK (auth.uid()::text = user_id);

-- Política: usuários só atualizam suas próprias tasks
-- CREATE POLICY "Users can update own tasks" ON tasks
--   FOR UPDATE USING (auth.uid()::text = user_id);

-- Política: usuários só deletam suas próprias tasks
-- CREATE POLICY "Users can delete own tasks" ON tasks
--   FOR DELETE USING (auth.uid()::text = user_id);

-- ============================================
-- 6. DADOS DE TESTE (OPCIONAL - REMOVA EM PRODUÇÃO)
-- ============================================
-- Descomente para criar dados de teste

-- INSERT INTO users (id, name, email, password, created_at, updated_at)
-- VALUES 
--   ('test-user-1', 'Usuário Teste', 'teste@example.com', '$2a$10$hashedpassword', NOW(), NOW())
-- ON CONFLICT (email) DO NOTHING;

-- ============================================
-- VERIFICAÇÃO
-- ============================================
-- Execute para verificar se todas as tabelas foram criadas:
-- SELECT table_name FROM information_schema.tables 
-- WHERE table_schema = 'public' 
-- AND table_name IN ('users', 'tasks', 'accounts', 'sessions', 'verification_tokens');

