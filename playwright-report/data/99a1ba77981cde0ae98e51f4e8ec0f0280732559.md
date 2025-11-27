# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e3]:
    - generic [ref=e4]:
      - heading "Criar Conta" [level=3] [ref=e5]
      - paragraph [ref=e6]: Crie uma conta para começar a gerenciar suas tarefas
    - generic [ref=e7]:
      - generic [ref=e8]:
        - generic [ref=e9]:
          - text: Nome
          - textbox "Nome" [ref=e10]:
            - /placeholder: Seu nome
            - text: Test User
        - generic [ref=e11]:
          - text: Email
          - textbox "Email" [ref=e12]:
            - /placeholder: seu@email.com
            - text: test-1764275753236@example.com
        - generic [ref=e13]:
          - text: Senha
          - textbox "Senha" [ref=e14]:
            - /placeholder: ••••••••
            - text: TestPassword123!
        - generic [ref=e15]:
          - text: Confirmar Senha
          - textbox "Confirmar Senha" [ref=e16]:
            - /placeholder: ••••••••
            - text: TestPassword123!
        - button "Criar Conta" [ref=e17] [cursor=pointer]
      - generic [ref=e18]:
        - text: Já tem uma conta?
        - link "Faça login" [ref=e19] [cursor=pointer]:
          - /url: /auth/login
  - region "Notifications alt+T"
  - alert [ref=e20]
```