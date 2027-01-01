# README — Revisão de segurança da landing page Fisioterapia

## Objetivo

Este pacote aplica melhorias de segurança sem redesenhar a página nem substituir os serviços já utilizados. O HTML, CSS, imagens, vídeo, textos, links e identidade visual foram preservados, com alterações pontuais nos atributos de segurança e na forma de registrar os eventos JavaScript.

**Importante:** a revisão foi feita sobre os arquivos recebidos. Não foi possível confirmar a configuração real da hospedagem, os controles da conta Formcarry ou o comportamento em produção. Faça os testes descritos abaixo antes de publicar.

---

## 1. O que foi encontrado no projeto

- Página principal: `index.html`.
- Folha de estilos: `style.css`.
- Vídeo e imagens locais nas pastas `video/` e `img/`.
- Google Fonts: `fonts.googleapis.com` e `fonts.gstatic.com`.
- Mapa incorporado: `www.google.com/maps`.
- Link de contato: `wa.me`.
- Formulário HTML enviado por `POST` para `https://formcarry.com/s/HOf9hv3xGQh`.
- O projeto recebido **não utiliza forms.app no código atual**. O endpoint encontrado é do **Formcarry**. O endereço foi mantido para não interromper o envio já configurado.

Não foram encontrados arquivos JavaScript externos no ZIP original; havia apenas um pequeno script inline no final do `index.html`.

---

## 2. Arquivos alterados/adicionados

### `index.html`

Alterações:
- Adicionada a meta tag `referrer` para limitar o envio de informações de referência a outros domínios.
- Adicionada uma política de permissões para câmera, microfone e geolocalização, que não são necessárias para esta página.
- Os atributos `onclick` foram substituídos por `data-action`. A função continua sendo a mesma, mas os eventos passam a ser tratados pelo arquivo externo `script.js`.
- O WhatsApp, que abre em nova aba, agora usa `rel="noopener noreferrer"` e `referrerpolicy="no-referrer"`.
- O formulário mantém o mesmo `action`, método e nomes de campos. Foram adicionados limites de comprimento e atributos de preenchimento automático aos campos.
- O iframe do mapa recebeu um `title` acessível.
- O JavaScript inline foi substituído por `script.js`, carregado com `defer`.

**Por que externalizar o JavaScript?** Isso permite usar `script-src 'self'` e bloquear scripts inline com CSP, sem precisar liberar `'unsafe-inline'` para scripts.

### `script.js` (novo)

- Mantém as funções `showForm()` e `hideForm()`.
- Mantém a abertura e o fechamento do formulário e das máscaras.
- Usa delegação de eventos em vez de atributos `onclick`.
- Adiciona fechamento com a tecla `Escape`.
- Não usa `eval()` e não executa conteúdo fornecido pelo visitante.

### `style.css`

Não foi alterado. Não foram identificados `@import` ou `url()` externos no CSS analisado. A aparência e as regras visuais foram mantidas.

### `.htaccess` (novo)

Contém cabeçalhos HTTP de segurança para hospedagem Apache:
- `Content-Security-Policy` (CSP);
- `X-Content-Type-Options`;
- `Referrer-Policy`;
- `X-Frame-Options`;
- `Permissions-Policy`;
- `Strict-Transport-Security` (HSTS, condicionado a HTTPS);
- desativação de listagem de diretórios.

O `.htaccess` só terá efeito se a hospedagem utilizar Apache e permitir essas diretivas/módulos. Se ocorrer erro HTTP 500 após enviar o arquivo, remova-o imediatamente e peça à hospedagem a configuração equivalente.

---

## 3. Explicação das principais proteções

### Content Security Policy (CSP)

A política limita os recursos que a página pode carregar:
- scripts: somente do próprio domínio;
- estilos: próprio domínio e Google Fonts;
- fontes: próprio domínio e Google Fonts;
- frames: Google Maps;
- envio de formulários: próprio domínio e Formcarry;
- objetos/plugins: bloqueados;
- enquadramento da página por outros sites: bloqueado.

A CSP pode bloquear um recurso novo que seja adicionado futuramente. Sempre que instalar analytics, pixel, chat, CAPTCHA, vídeo externo ou outra biblioteca, atualize a política de forma específica. Não resolva problemas adicionando `*` ou liberando `'unsafe-inline'` indiscriminadamente.

### XSS e validação

A página não possui backend próprio no pacote. As validações HTML (`required`, `type="email"` e limites de caracteres) ajudam na experiência e reduzem entradas acidentais, mas **não substituem validação no servidor**. O serviço que recebe o formulário deve validar e tratar os dados no lado do servidor.

Não inserir dados de visitantes usando `innerHTML`. Quando for necessário exibir texto recebido de um formulário ou URL, prefira `textContent`.

### Parâmetros de URL (`?` e `&`)

Nenhum código foi adicionado para remover parâmetros automaticamente. Isso foi intencional: parâmetros podem ser usados por campanhas, formulários ou integrações. Removê-los sem conhecer sua finalidade pode quebrar funcionalidades. Também não se deve colocar senhas, tokens privados ou credenciais em URLs.

### WhatsApp

O link existente foi preservado. `noopener` impede que a nova aba controle a aba de origem por `window.opener`; `noreferrer` e `no-referrer` evitam enviar a página de origem ao destino.

### Formcarry

O endpoint existente foi mantido. Revise no painel do Formcarry:
- proteção contra spam/CAPTCHA, se disponível no plano;
- notificações e destinatários;
- retenção e acesso aos envios;
- política de privacidade e tratamento dos dados;
- limites ou controles de envio disponíveis.

Não publique chaves privadas em HTML ou JavaScript.

---

## 4. Como publicar na Hostinger

1. Faça download/backup da versão atualmente publicada.
2. Teste os arquivos em uma cópia ou ambiente de teste, se disponível.
3. Envie os arquivos revisados preservando a estrutura de pastas.
4. Envie o `.htaccess` para a raiz do site, no mesmo nível de `index.html`, somente se a hospedagem usar Apache e permitir essas regras.
5. Confirme que o domínio abre em HTTPS e que o certificado SSL está válido.
6. Se o site passar por Cloudflare, evite duplicar cabeçalhos CSP sem conferir a política efetiva enviada ao navegador.

**Atenção:** não ative HSTS em domínio que ainda não esteja funcionando corretamente em HTTPS. A configuração fornecida só envia HSTS quando o servidor reconhece a conexão como HTTPS.

---

## 5. Checklist de testes após publicar

- [ ] A página abre normalmente em HTTPS.
- [ ] Fontes Montserrat carregam corretamente.
- [ ] Vídeo de fundo e imagens aparecem.
- [ ] Menu e links de navegação funcionam.
- [ ] Todos os botões de agendamento abrem o formulário.
- [ ] Máscara fecha o formulário ao clicar.
- [ ] Botão “Fechar” fecha o formulário.
- [ ] Tecla Escape fecha o formulário.
- [ ] O formulário aceita dados válidos e envia ao Formcarry.
- [ ] O WhatsApp abre em nova aba.
- [ ] O mapa do Google carrega.
- [ ] A versão mobile continua responsiva.
- [ ] O Console do navegador não apresenta violações CSP inesperadas.
- [ ] Não ocorre erro HTTP 500 por causa do `.htaccess`.

Para verificar os cabeçalhos, use as ferramentas de desenvolvedor do navegador: **F12 → Network → selecione o documento principal → Headers → Response Headers**.

---

## 6. Limitações e próximos passos

Esta entrega melhora a segurança do navegador e adiciona cabeçalhos no Apache, mas não equivale a uma auditoria completa nem garante proteção contra todos os ataques.

Recomendações adicionais:
- habilitar proteção anti-spam no Formcarry;
- manter conta da hospedagem e e-mail com senha exclusiva e MFA;
- manter backups e atualizar dependências externas;
- avaliar Cloudflare e regras de WAF, se compatíveis com a hospedagem;
- criar aviso de privacidade adequado à coleta de nome, telefone, e-mail e mensagem;
- revisar a política CSP sempre que novos serviços externos forem adicionados.

**Não há pagamento ou processamento monetário nesta página**, mas o formulário coleta dados pessoais. Trate esses dados com acesso restrito e retenção adequada.
