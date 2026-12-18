<?xml version="1.0" encoding="UTF-8"?>
<!-- Turns sitemap.xml into a readable page in browsers that still apply XSLT (Firefox, Safari).
     Search engines ignore it. -->
<xsl:stylesheet version="1.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:s="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
  exclude-result-prefixes="s xhtml image">
  <xsl:output method="html" encoding="UTF-8" indent="yes" doctype-system="about:legacy-compat" />

  <xsl:template match="/">
    <html lang="bg">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex" />
        <title>Карта на сайта | Психолог Теодора Бояджиева</title>
        <style>
          :root { --paper: #f6f2e9; --forest: #1c4326; --ink: #22301f; --line: #ddd5c3; --muted: #5d6656; }
          * { box-sizing: border-box; }
          body { margin: 0; background: var(--paper); color: var(--ink); font: 17px/1.6 "Onest", system-ui, -apple-system, "Segoe UI", sans-serif; }
          .wrap { max-width: 72rem; margin: 0 auto; padding: 4rem 1.5rem 5rem; }
          h1 { font-family: "Brygada 1918", Georgia, serif; font-weight: 500; font-size: 2.75rem; line-height: 1.1; color: var(--forest); margin: 0 0 1rem; }
          p.lead { max-width: 44rem; color: var(--muted); margin: 0 0 2.5rem; }
          .count { display: inline-block; margin-bottom: 1.25rem; padding: .35rem 1rem; border-radius: 999px; background: var(--forest); color: var(--paper); font-weight: 600; }
          table { width: 100%; border-collapse: collapse; background: #fffdf8; border: 1px solid var(--line); border-radius: 1rem; overflow: hidden; }
          th { text-align: left; font-weight: 600; color: var(--forest); padding: 1rem 1.25rem; border-bottom: 2px solid var(--line); background: #efe9da; }
          td { padding: .9rem 1.25rem; border-bottom: 1px solid var(--line); vertical-align: top; }
          tr:last-child td { border-bottom: 0; }
          tr:hover td { background: #f8f4ea; }
          a { color: var(--forest); text-decoration: none; word-break: break-all; }
          a:hover { text-decoration: underline; }
          .langs { white-space: nowrap; }
          .tag { display: inline-block; margin-right: .35rem; padding: .05rem .6rem; border: 1px solid var(--line); border-radius: 999px; color: var(--muted); }
          .num { white-space: nowrap; color: var(--muted); }
          @media (max-width: 760px) { .hide-sm { display: none; } h1 { font-size: 2.1rem; } td, th { padding: .8rem; } }
        </style>
      </head>
      <body>
        <div class="wrap">
          <h1>Карта на сайта</h1>
          <p class="lead">Този файл е за Google и другите търсачки. Тук са изброени всички страници на сайта, които трябва да се появяват в търсенето, заедно с езиковите им версии и датата на последната промяна. Новите статии се добавят автоматично, щом бъдат публикувани.</p>
          <div class="count"><xsl:value-of select="count(s:urlset/s:url)" /> страници</div>
          <table>
            <thead>
              <tr>
                <th>Страница</th>
                <th class="hide-sm">Езици</th>
                <th class="hide-sm">Снимки</th>
                <th>Последна промяна</th>
              </tr>
            </thead>
            <tbody>
              <xsl:for-each select="s:urlset/s:url">
                <tr>
                  <td><a href="{s:loc}"><xsl:value-of select="s:loc" /></a></td>
                  <td class="langs hide-sm">
                    <xsl:for-each select="xhtml:link[@hreflang != 'x-default']">
                      <span class="tag"><xsl:value-of select="substring(@hreflang, 1, 2)" /></span>
                    </xsl:for-each>
                  </td>
                  <td class="num hide-sm"><xsl:value-of select="count(image:image)" /></td>
                  <td class="num"><xsl:value-of select="s:lastmod" /></td>
                </tr>
              </xsl:for-each>
            </tbody>
          </table>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
