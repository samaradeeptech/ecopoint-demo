# EcoPoint — demonstração acadêmica pública

Versão demonstrativa do frontend do TCC EcoPoint, separada do sistema original. Mantém a apresentação interativa e a estética do projeto, com uma área do cliente sem cadastro e operações fictícias.

Não contém API, backend, SQLite, autenticação, credenciais, código administrativo, cadastro de funcionários, documentos privados ou integração física com Arduino. Nenhum dado é coletado ou enviado. Os dados simulados permanecem em memória e retornam ao início ao recarregar a página. Cupons são ilustrativos, sem valor comercial. Não publique a pasta original do TCC nem substitua a versão operacional por esta.

## Abrir no Windows

No PowerShell, extraia este ZIP e entre na pasta EcoPoint-Demonstracao (a que contém index.html). Execute:

```powershell
Start-Process .\index.html
```

Não é necessário npm ou instalar dependências. Clique em Experimentar para abrir a área demonstrativa.

## Verificação local

- Navegue pela página inicial e pela jornada interativa na moeda.
- Explore o painel do cliente, extrato, recompensas, pontos de coleta e perfil.
- Simule cinco latas: deve creditar 1 EcoPoint. A cota da experiência é de 10 latas.
- Resgate o cupom de 10 EcoPoints: o saldo deve diminuir em 10, e o cupom deve ser marcado como sem valor comercial.
- Verifique que recarregar a página restaura todos os dados.
- Não há coleta de dados pessoais nem telas administrativas.

## Publicar na Vercel

Depois de confirmar autorização dos coautores para divulgação, crie no GitHub um repositório novo, vazio, chamado ecopoint-demo. No PowerShell, dentro desta pasta:

```powershell
git init
git add .
git status
git commit -m "Publica demonstracao academica do EcoPoint"
git branch -M main
git remote add origin https://github.com/samaradeeptech/ecopoint-demo.git
git push -u origin main
```

O endereço do remote pressupõe o nome ecopoint-demo e a conta samaradeeptech; use o endereço exato mostrado no GitHub caso sejam diferentes. Revise git status antes do commit; não devem existir arquivos privados.

Na Vercel, importe esse novo repositório, escolha Other como framework (site estático), raiz do próprio repositório, sem comando de build ou instalação e sem variáveis de ambiente. O arquivo vercel.json contém cabeçalhos de segurança da demonstração. Publique e confirme o endereço na aba de implantação.

No script.js de seu portfólio, altere apenas o objeto ecopoint: publicationAuthorized: true (após autorização) e systemUrl: 'URL pública da demonstração'. Identifique-o como demonstração acadêmica, não como sistema operacional hospedado.

A validação deste site demonstrativo não substitui os testes do backend, do banco de dados, do cadastro real e da integração com hardware do projeto original.
