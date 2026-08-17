import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

const __filename =
  fileURLToPath(
    import.meta.url
  )

const __dirname =
  path.dirname(
    __filename
  )

const SRC_DIR =
  path.join(
    __dirname,
    "..",
    "src"
  )

const CONFIG_FILE =
  path.join(
    SRC_DIR,
    "config",
    "api.ts"
  )

const EXTENSOES = [
  ".ts",
  ".tsx",
]

const URL_ANTIGA =
  "http://localhost:3000"


function listarArquivos(
  pasta
) {
  const itens =
    fs.readdirSync(
      pasta,
      {
        withFileTypes: true,
      }
    )

  const arquivos = []

  for (
    const item of itens
  ) {
    const caminho =
      path.join(
        pasta,
        item.name
      )

    if (
      item.isDirectory()
    ) {
      arquivos.push(
        ...listarArquivos(
          caminho
        )
      )
      continue
    }

    if (
      !EXTENSOES.includes(
        path.extname(
          item.name
        )
      )
    ) {
      continue
    }

    arquivos.push(
      caminho
    )
  }

  return arquivos
}


function calcularImport(
  arquivo
) {
  const pastaArquivo =
    path.dirname(
      arquivo
    )

  const destino =
    path.join(
      SRC_DIR,
      "config",
      "api"
    )

  let relativo =
    path.relative(
      pastaArquivo,
      destino
    )

  relativo =
    relativo.replace(
      /\\/g,
      "/"
    )

  if (
    !relativo.startsWith(".")
  ) {
    relativo =
      `./${relativo}`
  }

  return relativo
}


function garantirImport(
  conteudo,
  arquivo
) {
  if (
    conteudo.includes(
      'import API_URL from'
    )
  ) {
    return conteudo
  }

  const importPath =
    calcularImport(
      arquivo
    )

  return (
    `import API_URL from "${importPath}"\n` +
    conteudo
  )
}


function substituirUrls(
  conteudo
) {
  let alterado =
    conteudo

  alterado =
    alterado.replace(
      /"http:\/\/localhost:3000([^"]*)"/g,
      (
        _,
        rota
      ) =>
        `\`\${API_URL}${rota}\``
    )

  alterado =
    alterado.replace(
      /'http:\/\/localhost:3000([^']*)'/g,
      (
        _,
        rota
      ) =>
        `\`\${API_URL}${rota}\``
    )

  alterado =
    alterado.replace(
      /`http:\/\/localhost:3000([^`]*)`/g,
      (
        _,
        rota
      ) =>
        `\`\${API_URL}${rota}\``
    )

  return alterado
}


const arquivos =
  listarArquivos(
    SRC_DIR
  )

let totalAlterados = 0

for (
  const arquivo of arquivos
) {
  if (
    path.resolve(
      arquivo
    ) ===
    path.resolve(
      CONFIG_FILE
    )
  ) {
    continue
  }

  const original =
    fs.readFileSync(
      arquivo,
      "utf8"
    )

  if (
    !original.includes(
      URL_ANTIGA
    )
  ) {
    continue
  }

  let novo =
    substituirUrls(
      original
    )

  novo =
    garantirImport(
      novo,
      arquivo
    )

  if (
    novo === original
  ) {
    continue
  }

  fs.writeFileSync(
    arquivo,
    novo,
    "utf8"
  )

  totalAlterados++

  console.log(
    "Alterado:",
    path.relative(
      path.join(
        __dirname,
        ".."
      ),
      arquivo
    )
  )
}

console.log("")
console.log(
  `Concluído. ${totalAlterados} arquivo(s) alterado(s).`
)