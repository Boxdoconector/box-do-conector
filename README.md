# Box do Conector: site

Site estático publicado no GitHub Pages em https://www.boxdoconector.com.br

- `index.html`: home
- `monte-seu-kit.html` e `configurador/`: o configurador "Monte seu kit"
- `produtos/`: catálogo, com a busca (`produtos/index.html`) e uma página por PN
- `img/pn/`: fotos das peças
- `sitemap.xml` e `robots.txt`: para o Google

As páginas de `produtos/`, o `sitemap.xml` e o `robots.txt` são gerados pelo
script `gerar-produtos.js`, que fica fora deste repositório. Não editar essas
páginas à mão: mudar os dados e rodar o script de novo.
