import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import session from "express-session"
import Database from "better-sqlite3"
import multer from "multer"
import path from "path"
import fs from "fs"
import { fileURLToPath } from "url"

const __filename =
  fileURLToPath(
    import.meta.url
  )

const __dirname =
  path.dirname(
    __filename
  )

dotenv.config({
  path: "./server/.env",
})

const db = new Database(
  "./server/pmce.db"
)

/* =========================================================
   EXPRESS
========================================================= */

const app = express()

const PORT =
  process.env.PORT || 3000

app.use(
  cors({
    origin:
      process.env.FRONTEND_URL,

    credentials: true,
  })
)

app.use(
  express.json()
)


/* =========================================================
   ARQUIVOS ENVIADOS
========================================================= */

app.use(
  "/uploads",
  express.static(
    path.resolve(
      "./server/uploads"
    )
  )
)

const isProduction =
  String(process.env.FRONTEND_URL || "")
    .startsWith("https://")

app.set(
  "trust proxy",
  1
)

app.use(
  session({
    secret:
      process.env.SESSION_SECRET ||
      "troque-essa-chave-depois",

    resave:
      false,

    saveUninitialized:
      false,

    cookie: {
      httpOnly:
        true,

      secure:
        isProduction,

      sameSite:
        isProduction
          ? "none"
          : "lax",

      maxAge:
        24 *
        60 *
        60 *
        1000,
    },
  })
)


  /*===========================================
| | CORREGEDORIA
===============================================*/

const CORREGEDORIA_UPLOAD_DIR =
  path.join(
    __dirname,
    "uploads",
    "corregedoria"
  )

if (
  !fs.existsSync(
    CORREGEDORIA_UPLOAD_DIR
  )
) {
  fs.mkdirSync(
    CORREGEDORIA_UPLOAD_DIR,
    {
      recursive: true,
    }
  )
}

app.use(
  "/uploads/corregedoria",
  express.static(
    CORREGEDORIA_UPLOAD_DIR
  )
)

const corregedoriaStorage =
  multer.diskStorage({

    destination: (
      req,
      file,
      cb
    ) => {

      cb(
        null,
        CORREGEDORIA_UPLOAD_DIR
      )

    },


    filename: (
      req,
      file,
      cb
    ) => {

      const extensao =
        path.extname(
          file.originalname
        )

      const nome =
        `${Date.now()}-${Math.round(
          Math.random() *
          1e9
        )}${extensao}`

      cb(
        null,
        nome
      )

    },

  })


const uploadCorregedoria =
  multer({

    storage:
      corregedoriaStorage,

    limits: {
      fileSize:
        10 *
        1024 *
        1024,
    },

    fileFilter: (
      req,
      file,
      cb
    ) => {

      const tiposPermitidos = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "application/pdf",
      ]

      if (
        !tiposPermitidos.includes(
          file.mimetype
        )
      ) {

        return cb(
          new Error(
            "Formato de arquivo não permitido."
          )
        )

      }

      cb(
        null,
        true
      )

    },

  })

  /* =========================================================
   CORREGEDORIA - CASOS
========================================================= */

db.exec(`
  CREATE TABLE IF NOT EXISTS corregedoria_casos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    codigo TEXT NOT NULL UNIQUE,

    titulo TEXT NOT NULL,

    tipo TEXT NOT NULL,

    investigado_id TEXT,
    investigado_qra TEXT,
    investigado_rg TEXT,

    descricao TEXT NOT NULL,

    status TEXT NOT NULL DEFAULT 'Aberto',

    prioridade TEXT NOT NULL DEFAULT 'Média',

    responsavel_id TEXT,
    responsavel_nome TEXT,

    resultado TEXT,
    decisao_final TEXT,

    concluido_em TEXT,

    criado_por_id TEXT NOT NULL,
    criado_por_nome TEXT NOT NULL,

    criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`)

/* =========================================================
   CORREGEDORIA - ANDAMENTOS
========================================================= */

db.exec(`
  CREATE TABLE IF NOT EXISTS corregedoria_andamentos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    caso_id INTEGER NOT NULL,

    tipo TEXT NOT NULL DEFAULT 'Andamento',

    titulo TEXT NOT NULL,

    descricao TEXT,

    criado_por_id TEXT NOT NULL,
    criado_por_nome TEXT NOT NULL,

    criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`)

/* =========================================================
   CORREGEDORIA - PROVAS
========================================================= */

db.exec(`
  CREATE TABLE IF NOT EXISTS corregedoria_provas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    caso_id INTEGER NOT NULL,

    tipo TEXT NOT NULL DEFAULT 'Arquivo',

    nome_original TEXT,

    nome_arquivo TEXT,

    arquivo_url TEXT,

    link_externo TEXT,

    descricao TEXT,

    enviado_por_id TEXT NOT NULL,
    enviado_por_nome TEXT NOT NULL,

    criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`)

function gerarCodigoCorregedoria(
  id
) {
  return `COR-${String(
    id
  ).padStart(
    4,
    "0"
  )}`
}

async function verificarCorregedoria(
  discordId
) {
  try {
    const membro =
      await buscarMembroDiscord(
        discordId
      )

    if (!membro) {
      return false
    }

    const cargos =
      Array.isArray(
        membro.roles
      )
        ? membro.roles
        : []

    return cargos.some(
      (cargoId) =>
        CARGOS_CORREGEDORIA.includes(
          cargoId
        )
    )

  } catch (error) {
    console.error(
      "Erro ao verificar Corregedoria:",
      error
    )

    return false
  }
}

async function exigirCorregedoria(
  req,
  res,
  next
) {
  if (
    !req.session ||
    !req.session.user
  ) {
    return res
      .status(401)
      .json({
        message:
          "Usuário não autenticado.",
      })
  }

  try {
    const autorizado =
      await verificarCorregedoria(
        req.session.user.id
      )

    if (!autorizado) {
      return res
        .status(403)
        .json({
          message:
            "Você não possui permissão para acessar a Corregedoria.",
        })
    }

    next()

  } catch (error) {
    console.error(
      "Erro ao validar Corregedoria:",
      error
    )

    return res
      .status(500)
      .json({
        message:
          "Não foi possível validar sua permissão.",
      })
  }
}

/* =========================================================
   CORREGEDORIA - LISTAR CASOS
========================================================= */

app.get(
  "/api/corregedoria/casos",
  exigirCorregedoria,
  (req, res) => {
    try {
      const casos =
        db.prepare(`
          SELECT
            c.*,

            (
              SELECT COUNT(*)
              FROM corregedoria_andamentos a
              WHERE a.caso_id = c.id
            ) AS total_andamentos,

            (
              SELECT COUNT(*)
              FROM corregedoria_provas p
              WHERE p.caso_id = c.id
            ) AS total_provas

          FROM corregedoria_casos c

          ORDER BY
            CASE
              WHEN c.status = 'Aberto'
              THEN 0

              WHEN c.status = 'Em investigação'
              THEN 1

              WHEN c.status = 'Aguardando decisão'
              THEN 2

              ELSE 3
            END,

            c.id DESC
        `).all()

      res.json(casos)

    } catch (error) {
      console.error(
        "Erro ao carregar casos da Corregedoria:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível carregar os casos.",
      })
    }
  }
)

/* =========================================================
   CORREGEDORIA - CRIAR CASO
========================================================= */

app.post(
  "/api/corregedoria/casos",
  exigirCorregedoria,
  (req, res) => {
    try {
      const {
        titulo,
        tipo,

        investigado_id,
        investigado_qra,
        investigado_rg,

        descricao,

        prioridade,

        responsavel_id,
        responsavel_nome,
      } = req.body

      if (!titulo?.trim()) {
        return res.status(400).json({
          message:
            "Informe o título do caso.",
        })
      }

      if (!tipo?.trim()) {
        return res.status(400).json({
          message:
            "Informe o tipo do caso.",
        })
      }

      if (!descricao?.trim()) {
        return res.status(400).json({
          message:
            "Informe a descrição inicial.",
        })
      }

      const prioridadesPermitidas = [
        "Baixa",
        "Média",
        "Alta",
      ]

      const prioridadeFinal =
        prioridadesPermitidas.includes(
          prioridade
        )
          ? prioridade
          : "Média"

      const nomeCriador =
        req.session.user.globalName ||
        req.session.user.username ||
        "Corregedoria"

      const codigoTemporario =
        `TEMP-COR-${Date.now()}-${Math.round(
          Math.random() * 1e9
        )}`

      const resultado =
        db.prepare(`
          INSERT INTO corregedoria_casos (
            codigo,

            titulo,
            tipo,

            investigado_id,
            investigado_qra,
            investigado_rg,

            descricao,

            status,
            prioridade,

            responsavel_id,
            responsavel_nome,

            criado_por_id,
            criado_por_nome
          )

          VALUES (
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?
          )
        `).run(
          codigoTemporario,

          titulo.trim(),
          tipo.trim(),

          investigado_id?.trim() || null,
          investigado_qra?.trim() || null,
          investigado_rg?.trim() || null,

          descricao.trim(),

          "Aberto",
          prioridadeFinal,

          responsavel_id?.trim() || null,
          responsavel_nome?.trim() || null,

          req.session.user.id,
          nomeCriador
        )

      const codigo =
        gerarCodigoCorregedoria(
          resultado.lastInsertRowid
        )

      db.prepare(`
        UPDATE corregedoria_casos
        SET codigo = ?
        WHERE id = ?
      `).run(
        codigo,
        resultado.lastInsertRowid
      )

      db.prepare(`
        INSERT INTO corregedoria_andamentos (
          caso_id,
          tipo,
          titulo,
          descricao,
          criado_por_id,
          criado_por_nome
        )

        VALUES (
          ?,
          ?,
          ?,
          ?,
          ?,
          ?
        )
      `).run(
        resultado.lastInsertRowid,
        "Abertura",
        "Caso aberto",
        descricao.trim(),
        req.session.user.id,
        nomeCriador
      )

      const caso =
        db.prepare(`
          SELECT *
          FROM corregedoria_casos
          WHERE id = ?
        `).get(
          resultado.lastInsertRowid
        )

      registrarAtividade({
        tipo:
          "corregedoria",

        titulo:
          "Caso aberto na Corregedoria",

        descricao:
          `${codigo} — ${titulo.trim()} foi aberto.`,

        usuarioId:
          req.session.user.id,

        usuarioNome:
          nomeCriador,
      })

      res.status(201).json(caso)

    } catch (error) {
      console.error(
        "Erro ao criar caso da Corregedoria:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível criar o caso.",
      })
    }
  }
)

/* =========================================================
   CORREGEDORIA - DETALHES DO CASO
========================================================= */

app.get(
  "/api/corregedoria/casos/:id",
  exigirCorregedoria,
  (req, res) => {
    try {
      const id =
        Number(req.params.id)

      if (!Number.isInteger(id)) {
        return res.status(400).json({
          message:
            "Caso inválido.",
        })
      }

      const caso =
        db.prepare(`
          SELECT *
          FROM corregedoria_casos
          WHERE id = ?
        `).get(id)

      if (!caso) {
        return res.status(404).json({
          message:
            "Caso não encontrado.",
        })
      }

      const andamentos =
        db.prepare(`
          SELECT *
          FROM corregedoria_andamentos

          WHERE caso_id = ?

          ORDER BY id DESC
        `).all(id)

      const provas =
        db.prepare(`
          SELECT *
          FROM corregedoria_provas

          WHERE caso_id = ?

          ORDER BY id DESC
        `).all(id)

      res.json({
        caso,
        andamentos,
        provas,
      })

    } catch (error) {
      console.error(
        "Erro ao carregar caso:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível carregar o caso.",
      })
    }
  }
)

/* =========================================================
   CORREGEDORIA - ADICIONAR ANDAMENTO
========================================================= */

app.post(
  "/api/corregedoria/casos/:id/andamentos",
  exigirCorregedoria,
  (req, res) => {
    try {
      const casoId =
        Number(req.params.id)

      const {
        tipo,
        titulo,
        descricao,
      } = req.body

      if (!Number.isInteger(casoId)) {
        return res.status(400).json({
          message:
            "Caso inválido.",
        })
      }

      if (!titulo?.trim()) {
        return res.status(400).json({
          message:
            "Informe o título do andamento.",
        })
      }

      const caso =
        db.prepare(`
          SELECT *
          FROM corregedoria_casos
          WHERE id = ?
        `).get(casoId)

      if (!caso) {
        return res.status(404).json({
          message:
            "Caso não encontrado.",
        })
      }

      const usuarioNome =
        req.session.user.globalName ||
        req.session.user.username ||
        "Corregedoria"

      const resultado =
        db.prepare(`
          INSERT INTO corregedoria_andamentos (
            caso_id,
            tipo,
            titulo,
            descricao,
            criado_por_id,
            criado_por_nome
          )

          VALUES (
            ?,
            ?,
            ?,
            ?,
            ?,
            ?
          )
        `).run(
          casoId,
          tipo?.trim() || "Andamento",
          titulo.trim(),
          descricao?.trim() || null,
          req.session.user.id,
          usuarioNome
        )

      db.prepare(`
        UPDATE corregedoria_casos
        SET atualizado_em = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(casoId)

      const andamento =
        db.prepare(`
          SELECT *
          FROM corregedoria_andamentos
          WHERE id = ?
        `).get(
          resultado.lastInsertRowid
        )

      res.status(201).json(andamento)

    } catch (error) {
      console.error(
        "Erro ao adicionar andamento:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível adicionar o andamento.",
      })
    }
  }
)

/* =========================================================
   CORREGEDORIA - ATUALIZAR CASO
========================================================= */

app.patch(
  "/api/corregedoria/casos/:id",
  exigirCorregedoria,
  (req, res) => {
    try {
      const id =
        Number(req.params.id)

      if (!Number.isInteger(id)) {
        return res.status(400).json({
          message:
            "Caso inválido.",
        })
      }

      const caso =
        db.prepare(`
          SELECT *
          FROM corregedoria_casos
          WHERE id = ?
        `).get(id)

      if (!caso) {
        return res.status(404).json({
          message:
            "Caso não encontrado.",
        })
      }

      const {
        status,
        prioridade,
        responsavel_id,
        responsavel_nome,
      } = req.body

      const statusPermitidos = [
        "Aberto",
        "Em investigação",
        "Aguardando decisão",
        "Concluído",
        "Arquivado",
      ]

      const prioridadesPermitidas = [
        "Baixa",
        "Média",
        "Alta",
      ]

      const statusFinal =
        statusPermitidos.includes(status)
          ? status
          : caso.status

      const prioridadeFinal =
        prioridadesPermitidas.includes(
          prioridade
        )
          ? prioridade
          : caso.prioridade

      db.prepare(`
        UPDATE corregedoria_casos

        SET
          status = ?,
          prioridade = ?,
          responsavel_id = ?,
          responsavel_nome = ?,
          atualizado_em = CURRENT_TIMESTAMP

        WHERE id = ?
      `).run(
        statusFinal,
        prioridadeFinal,
        responsavel_id?.trim() || null,
        responsavel_nome?.trim() || null,
        id
      )

      const atualizado =
        db.prepare(`
          SELECT *
          FROM corregedoria_casos
          WHERE id = ?
        `).get(id)

      res.json(atualizado)

    } catch (error) {
      console.error(
        "Erro ao atualizar caso:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível atualizar o caso.",
      })
    }
  }
)

/* =========================================================
   CORREGEDORIA - CONCLUIR CASO
========================================================= */

app.post(
  "/api/corregedoria/casos/:id/concluir",
  exigirCorregedoria,
  (req, res) => {
    try {
      const id =
        Number(req.params.id)

      const {
        resultado,
        decisao_final,
      } = req.body

      if (!Number.isInteger(id)) {
        return res.status(400).json({
          message:
            "Caso inválido.",
        })
      }

      if (!resultado?.trim()) {
        return res.status(400).json({
          message:
            "Informe o resultado do processo.",
        })
      }

      if (!decisao_final?.trim()) {
        return res.status(400).json({
          message:
            "Informe a decisão final.",
        })
      }

      const caso =
        db.prepare(`
          SELECT *
          FROM corregedoria_casos
          WHERE id = ?
        `).get(id)

      if (!caso) {
        return res.status(404).json({
          message:
            "Caso não encontrado.",
        })
      }

      const responsavel =
        req.session.user.globalName ||
        req.session.user.username ||
        "Corregedoria"

      const agora =
        new Date().toISOString()

      db.prepare(`
        UPDATE corregedoria_casos

        SET
          status = 'Concluído',
          resultado = ?,
          decisao_final = ?,
          concluido_em = ?,
          atualizado_em = CURRENT_TIMESTAMP

        WHERE id = ?
      `).run(
        resultado.trim(),
        decisao_final.trim(),
        agora,
        id
      )

      db.prepare(`
        INSERT INTO corregedoria_andamentos (
          caso_id,
          tipo,
          titulo,
          descricao,
          criado_por_id,
          criado_por_nome
        )

        VALUES (
          ?,
          ?,
          ?,
          ?,
          ?,
          ?
        )
      `).run(
        id,
        "Conclusão",
        "Processo concluído",
        decisao_final.trim(),
        req.session.user.id,
        responsavel
      )

      const atualizado =
        db.prepare(`
          SELECT *
          FROM corregedoria_casos
          WHERE id = ?
        `).get(id)

      registrarAtividade({
        tipo:
          "corregedoria_concluida",

        titulo:
          "Processo da Corregedoria concluído",

        descricao:
          `${caso.codigo} foi concluído com resultado: ${resultado.trim()}.`,

        usuarioId:
          req.session.user.id,

        usuarioNome:
          responsavel,
      })

      res.json(atualizado)

    } catch (error) {
      console.error(
        "Erro ao concluir caso:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível concluir o caso.",
      })
    }
  }
)

/* =========================================================
   CORREGEDORIA - ANEXAR PROVA
========================================================= */

app.post(
  "/api/corregedoria/casos/:id/provas",
  exigirCorregedoria,
  uploadCorregedoria.single("arquivo"),
  (req, res) => {
    try {
      const casoId =
        Number(req.params.id)

      if (!Number.isInteger(casoId)) {
        return res.status(400).json({
          message:
            "Caso inválido.",
        })
      }

      const caso =
        db.prepare(`
          SELECT *
          FROM corregedoria_casos
          WHERE id = ?
        `).get(casoId)

      if (!caso) {
        if (req.file?.path) {
          fs.unlinkSync(
            req.file.path
          )
        }

        return res.status(404).json({
          message:
            "Caso não encontrado.",
        })
      }

      if (!req.file) {
        return res.status(400).json({
          message:
            "Selecione um arquivo.",
        })
      }

      const {
        descricao,
      } = req.body

      const usuarioNome =
        req.session.user.globalName ||
        req.session.user.username ||
        "Corregedoria"

      const arquivoUrl =
        `/uploads/corregedoria/${req.file.filename}`

      const resultado =
        db.prepare(`
          INSERT INTO corregedoria_provas (
            caso_id,

            tipo,

            nome_original,
            nome_arquivo,

            arquivo_url,

            descricao,

            enviado_por_id,
            enviado_por_nome
          )

          VALUES (
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?
          )
        `).run(
          casoId,

          req.file.mimetype ===
          "application/pdf"
            ? "Documento"
            : "Imagem",

          req.file.originalname,
          req.file.filename,

          arquivoUrl,

          descricao?.trim() || null,

          req.session.user.id,
          usuarioNome
        )

      const prova =
        db.prepare(`
          SELECT *
          FROM corregedoria_provas
          WHERE id = ?
        `).get(
          resultado.lastInsertRowid
        )

      res.status(201).json(prova)

    } catch (error) {
      console.error(
        "Erro ao anexar prova:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível anexar a prova.",
      })
    }
  }
)

/* =========================================================
   CORREGEDORIA - PROVA POR LINK
========================================================= */

app.post(
  "/api/corregedoria/casos/:id/provas/link",
  exigirCorregedoria,
  (req, res) => {
    try {
      const casoId =
        Number(req.params.id)

      const {
        link,
        descricao,
      } = req.body

      if (!Number.isInteger(casoId)) {
        return res.status(400).json({
          message:
            "Caso inválido.",
        })
      }

      if (!link?.trim()) {
        return res.status(400).json({
          message:
            "Informe o link da prova.",
        })
      }

      const caso =
        db.prepare(`
          SELECT *
          FROM corregedoria_casos
          WHERE id = ?
        `).get(casoId)

      if (!caso) {
        return res.status(404).json({
          message:
            "Caso não encontrado.",
        })
      }

      const usuarioNome =
        req.session.user.globalName ||
        req.session.user.username ||
        "Corregedoria"

      const resultado =
        db.prepare(`
          INSERT INTO corregedoria_provas (
            caso_id,
            tipo,
            link_externo,
            descricao,
            enviado_por_id,
            enviado_por_nome
          )

          VALUES (
            ?,
            ?,
            ?,
            ?,
            ?,
            ?
          )
        `).run(
          casoId,
          "Link",
          link.trim(),
          descricao?.trim() || null,
          req.session.user.id,
          usuarioNome
        )

      const prova =
        db.prepare(`
          SELECT *
          FROM corregedoria_provas
          WHERE id = ?
        `).get(
          resultado.lastInsertRowid
        )

      res.status(201).json(prova)

    } catch (error) {
      console.error(
        "Erro ao adicionar link de prova:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível adicionar a prova.",
      })
    }
  }
)

/* =========================================================
   CORREGEDORIA - REMOVER PROVA
========================================================= */

app.delete(
  "/api/corregedoria/provas/:id",
  exigirCorregedoria,
  (req, res) => {
    try {
      const id =
        Number(req.params.id)

      if (!Number.isInteger(id)) {
        return res.status(400).json({
          message:
            "Prova inválida.",
        })
      }

      const prova =
        db.prepare(`
          SELECT *
          FROM corregedoria_provas
          WHERE id = ?
        `).get(id)

      if (!prova) {
        return res.status(404).json({
          message:
            "Prova não encontrada.",
        })
      }

      if (prova.nome_arquivo) {
        const caminho =
          path.join(
            CORREGEDORIA_UPLOAD_DIR,
            prova.nome_arquivo
          )

        if (
          fs.existsSync(
            caminho
          )
        ) {
          fs.unlinkSync(
            caminho
          )
        }
      }

      db.prepare(`
        DELETE FROM corregedoria_provas
        WHERE id = ?
      `).run(id)

      res.json({
        message:
          "Prova removida com sucesso.",
      })

    } catch (error) {
      console.error(
        "Erro ao remover prova:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível remover a prova.",
      })
    }
  }
)

/* =========================================================
   UPLOADS - APREENSÕES
========================================================= */

const uploadDir = path.resolve(
  "./server/uploads/apreensoes"
)

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, {
    recursive: true,
  })
}

const storage = multer.diskStorage({
  destination: (
    req,
    file,
    callback
  ) => {
    callback(
      null,
      uploadDir
    )
  },

  filename: (
    req,
    file,
    callback
  ) => {
    const extensao =
      path.extname(
        file.originalname
      ).toLowerCase()

    const nomeArquivo =
      `${Date.now()}-${Math.round(
        Math.random() * 1e9
      )}${extensao}`

    callback(
      null,
      nomeArquivo
    )
  },
})

const upload = multer({
  storage,

  limits: {
    fileSize:
      5 * 1024 * 1024,
  },

  fileFilter: (
    req,
    file,
    callback
  ) => {
    const formatosPermitidos = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ]

    if (
      !formatosPermitidos.includes(
        file.mimetype
      )
    ) {
      return callback(
        new Error(
          "Formato de imagem inválido. Utilize JPG, PNG ou WEBP."
        )
      )
    }

    callback(
      null,
      true
    )
  },
})

/* =========================================================
   UPLOADS - PROCURADOS
========================================================= */

const uploadProcuradosDir =
  path.resolve(
    "./server/uploads/procurados"
  )

if (
  !fs.existsSync(
    uploadProcuradosDir
  )
) {
  fs.mkdirSync(
    uploadProcuradosDir,
    {
      recursive: true,
    }
  )
}

const storageProcurados =
  multer.diskStorage({

    destination: (
      req,
      file,
      callback
    ) => {
      callback(
        null,
        uploadProcuradosDir
      )
    },

    filename: (
      req,
      file,
      callback
    ) => {
      const extensao =
        path.extname(
          file.originalname
        ).toLowerCase()

      const nomeArquivo =
        `${Date.now()}-${Math.round(
          Math.random() * 1e9
        )}${extensao}`

      callback(
        null,
        nomeArquivo
      )
    },

  })

const uploadProcurados =
  multer({
    storage:
      storageProcurados,

    limits: {
      fileSize:
        5 * 1024 * 1024,
    },

    fileFilter: (
      req,
      file,
      callback
    ) => {
      const permitidos = [
        "image/jpeg",
        "image/png",
        "image/webp",
      ]

      if (
        !permitidos.includes(
          file.mimetype
        )
      ) {
        return callback(
          new Error(
            "Formato de imagem inválido. Utilize JPG, PNG ou WEBP."
          )
        )
      }

      callback(
        null,
        true
      )
    },
  })

/* =========================================================
   BANCO DE DADOS
========================================================= */

db.exec(`
  CREATE TABLE IF NOT EXISTS ausencias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    discord_id TEXT NOT NULL,

    inicio TEXT NOT NULL,
    fim TEXT NOT NULL,

    motivo TEXT NOT NULL,
    observacoes TEXT,

    status TEXT NOT NULL DEFAULT 'Pendente',

    criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`)

db.exec(`
  CREATE TABLE IF NOT EXISTS policiais (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    discord_id TEXT NOT NULL UNIQUE,

    qra TEXT,
    rg TEXT,
    patente TEXT,
    subdivisao TEXT,

    situacao TEXT NOT NULL DEFAULT 'Ativo',

    criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`)

/* =========================================================
   ATIVIDADES DO SISTEMA
========================================================= */

db.exec(`
  CREATE TABLE IF NOT EXISTS atividades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    tipo TEXT NOT NULL,
    titulo TEXT NOT NULL,
    descricao TEXT,

    usuario_id TEXT,
    usuario_nome TEXT,

    criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`)

/* =========================================================
   APREENSÕES
========================================================= */

db.exec(`
  CREATE TABLE IF NOT EXISTS apreensoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    protocolo TEXT NOT NULL UNIQUE,

    responsavel_id TEXT NOT NULL,
    responsavel_nome TEXT NOT NULL,

    suspeito_nome TEXT,
    suspeito_rg TEXT,

    local TEXT NOT NULL,
    tipo TEXT NOT NULL,

    itens TEXT NOT NULL,
    equipe TEXT,

    observacoes TEXT,

    foto_individuo TEXT,
    foto_inventario TEXT,

    status TEXT NOT NULL DEFAULT 'Registrada',

    criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`)

/* =========================================================
   PROCURADOS
========================================================= */

db.exec(`
  CREATE TABLE IF NOT EXISTS procurados (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    protocolo TEXT NOT NULL UNIQUE,

    registrado_por_id TEXT NOT NULL,
    registrado_por_nome TEXT NOT NULL,

    nome TEXT NOT NULL,
    rg TEXT,

    motivo TEXT NOT NULL,

    prioridade TEXT NOT NULL DEFAULT 'Normal',

    observacoes TEXT,

    foto TEXT,

    status TEXT NOT NULL DEFAULT 'Procurado',

    criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`)

/* =========================================================
   PUNIÇÕES
========================================================= */

db.exec(`
  CREATE TABLE IF NOT EXISTS punicoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    protocolo TEXT NOT NULL UNIQUE,

    policial_id TEXT NOT NULL,
    policial_qra TEXT NOT NULL,
    policial_rg TEXT,

    tipo TEXT NOT NULL,
    motivo TEXT NOT NULL,

    inicio TEXT,
    fim TEXT,

    observacoes TEXT,

    aplicado_por_id TEXT NOT NULL,
    aplicado_por_nome TEXT NOT NULL,

    status TEXT NOT NULL DEFAULT 'Ativa',

    criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`)

/* =========================================================
   CURSOS
========================================================= */

db.exec(`
  CREATE TABLE IF NOT EXISTS cursos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    codigo TEXT NOT NULL UNIQUE,

    nome TEXT NOT NULL,
    sigla TEXT,

    descricao TEXT,

    carga_horaria INTEGER,

    responsavel_id TEXT,
    responsavel_nome TEXT,

    status TEXT NOT NULL DEFAULT 'Disponível',

    criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`)

/* =========================================================
   CURSOS - POLICIAIS
========================================================= */

db.exec(`
  CREATE TABLE IF NOT EXISTS cursos_policiais (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    curso_id INTEGER NOT NULL,

    policial_id TEXT NOT NULL,
    policial_qra TEXT,
    policial_rg TEXT,

    situacao TEXT NOT NULL DEFAULT 'Matriculado',

    observacoes TEXT,

    concluido_em TEXT,

    criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE (
      curso_id,
      policial_id
    )
  )
`)

/* =========================================================
   EDITAIS
========================================================= */

db.exec(`
  CREATE TABLE IF NOT EXISTS editais (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    codigo TEXT NOT NULL UNIQUE,

    titulo TEXT NOT NULL,

    categoria TEXT NOT NULL DEFAULT 'Processo Seletivo',

    resumo TEXT,

    conteudo TEXT NOT NULL,

    status TEXT NOT NULL DEFAULT 'Rascunho',

    inscricoes_abertas INTEGER NOT NULL DEFAULT 0,

    data_publicacao TEXT,

    data_encerramento TEXT,

    link_externo TEXT,

    formulario TEXT,

    criado_por_id TEXT NOT NULL,
    criado_por_nome TEXT NOT NULL,

    criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`)


/* =========================================================
   INSCRIÇÕES DOS EDITAIS
========================================================= */

db.exec(`
  CREATE TABLE IF NOT EXISTS edital_inscricoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    edital_id INTEGER NOT NULL,

    discord_id TEXT NOT NULL,

    discord_nome TEXT NOT NULL,

    discord_username TEXT,

    respostas TEXT,

    status TEXT NOT NULL DEFAULT 'Pendente',

    observacoes_admin TEXT,

    analisado_por_id TEXT,
    analisado_por_nome TEXT,

    criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE (
      edital_id,
      discord_id
    )
  )
`)

/* =========================================================
   ATUALIZAR TABELA AUSÊNCIAS
========================================================= */

const colunasAusencias = db
  .prepare(
    "PRAGMA table_info(ausencias)"
  )
  .all()

const nomesColunas =
  colunasAusencias.map(
    (coluna) => coluna.name
  )

if (
  !nomesColunas.includes(
    "analisado_por_id"
  )
) {
  db.prepare(`
    ALTER TABLE ausencias
    ADD COLUMN analisado_por_id TEXT
  `).run()
}

if (
  !nomesColunas.includes(
    "analisado_por_nome"
  )
) {
  db.prepare(`
    ALTER TABLE ausencias
    ADD COLUMN analisado_por_nome TEXT
  `).run()
}

if (
  !nomesColunas.includes(
    "analisado_em"
  )
) {
  db.prepare(`
    ALTER TABLE ausencias
    ADD COLUMN analisado_em TEXT
  `).run()
}

if (
  !nomesColunas.includes(
    "observacao_analise"
  )
) {
  db.prepare(`
    ALTER TABLE ausencias
    ADD COLUMN observacao_analise TEXT
  `).run()
}

if (
  !nomesColunas.includes(
    "solicitacao_origem_id"
  )
) {
  db.prepare(`
    ALTER TABLE ausencias
    ADD COLUMN solicitacao_origem_id INTEGER
  `).run()
}

/* =========================================================
   ATUALIZAR TABELA APREENSÕES
========================================================= */

const colunasApreensoes = db
  .prepare(
    "PRAGMA table_info(apreensoes)"
  )
  .all()

const nomesColunasApreensoes =
  colunasApreensoes.map(
    (coluna) => coluna.name
  )

if (
  !nomesColunasApreensoes.includes(
    "foto_individuo"
  )
) {
  db.prepare(`
    ALTER TABLE apreensoes
    ADD COLUMN foto_individuo TEXT
  `).run()
}

if (
  !nomesColunasApreensoes.includes(
    "foto_inventario"
  )
) {
  db.prepare(`
    ALTER TABLE apreensoes
    ADD COLUMN foto_inventario TEXT
  `).run()
}

/* =========================================================
   CARGOS / PERMISSÕES
========================================================= */

const CARGOS_GESTAO_AUSENCIAS = [
  "1141776577328324669", // Coronel
  "1141776588749418626", // Tenente-Coronel
  "1481819360556351630",
]

const CARGOS_GESTAO_EFETIVO = [
  "1141776577328324669", // Coronel
  "1141776588749418626", // Tenente-Coronel
  "1481819360556351630",
]

const CARGOS_GESTAO_CURSOS = [
  "1141776577328324669", // Coronel
  "1481819360556351630",
  "1141776588749418626",
  "1538634454963064833",
]

const CARGOS_GESTAO_EDITAIS = [
  "1141776577328324669", // Coronel
  "1141776588749418626", // Tenente-Coronel
  "1538683758826487880", // Resp. Editais
]

const CARGOS_CORREGEDORIA = [
  "1141776577328324669", // Coronel
  "1141776588749418626", // Tenente-Coronel
  "1207766443693838387", // Responsável Corregedoria
]

const CARGO_POLICIAL = 
  "1141776608387149924"


/* =========================================================
   REGISTRAR ATIVIDADE
========================================================= */

function gerarProtocoloApreensao(id) {
  return `APR-${String(id).padStart(4, "0")}`
}

function gerarCodigoCurso(
  id
) {
  return `CRS-${String(
    id
  ).padStart(
    4,
    "0"
  )}`
}

function gerarCodigoEdital(
  id
) {
  return `EDT-${String(
    id
  ).padStart(
    4,
    "0"
  )}`
}

function gerarProtocoloPunicao(
  id
) {
  return `PUN-${String(
    id
  ).padStart(
    4,
    "0"
  )}`
}

function gerarProtocoloProcurado(
  id
) {
  return `PRC-${String(
    id
  ).padStart(
    4,
    "0"
  )}`
}

function registrarAtividade({
  tipo,
  titulo,
  descricao = null,
  usuarioId = null,
  usuarioNome = null,
}) {
  try {
    db.prepare(`
      INSERT INTO atividades (
        tipo,
        titulo,
        descricao,
        usuario_id,
        usuario_nome
      )
      VALUES (?, ?, ?, ?, ?)
    `).run(
      tipo,
      titulo,
      descricao,
      usuarioId,
      usuarioNome
    )
  } catch (error) {
    console.error(
      "Erro ao registrar atividade:",
      error
    )
  }
}

/* =========================================================
   DISCORD - BUSCAR MEMBRO
========================================================= */

async function buscarMembroDiscord(
  discordId
) {
  const guildId =
    process.env
      .DISCORD_GUILD_ID

  const botToken =
    process.env
      .DISCORD_BOT_TOKEN

  if (
    !guildId ||
    !botToken
  ) {
    throw new Error(
      "DISCORD_GUILD_ID ou DISCORD_BOT_TOKEN não configurado."
    )
  }

  const response =
    await fetch(
      `https://discord.com/api/v10/guilds/${guildId}/members/${discordId}`,
      {
        headers: {
          Authorization:
            `Bot ${botToken}`,
        },
      }
    )

  if (
    response.status === 404
  ) {
    return null
  }

  if (!response.ok) {
    const erro =
      await response.text()

    console.error(
      "Erro ao consultar membro no Discord:",
      response.status,
      erro
    )

    throw new Error(
      "Não foi possível consultar o membro no Discord."
    )
  }

  return response.json()
}

/* =========================================================
   DISCORD - MONTAR PERFIL
========================================================= */

async function montarPerfilDiscord(
  discordId
) {
  const membro =
    await buscarMembroDiscord(
      discordId
    )

  if (!membro) {
    return {
      discordId,

      nome:
        "Usuário não encontrado",

      username: "",

      avatar: null,
    }
  }

  const usuario =
    membro.user

  const nome =
    membro.nick ||
    usuario.global_name ||
    usuario.username

  const avatar =
    usuario.avatar
      ? `https://cdn.discordapp.com/avatars/${usuario.id}/${usuario.avatar}.png`
      : null

  return {
    discordId,

    nome,

    username:
      usuario.username,

    avatar,
  }
}

/* =========================================================
   VERIFICAR GESTÃO DE AUSÊNCIAS
========================================================= */

async function verificarGestaoAusencias(
  discordId
) {
  const membro =
    await buscarMembroDiscord(
      discordId
    )

  if (!membro) {
    return false
  }

  return membro.roles.some(
    (roleId) =>
      CARGOS_GESTAO_AUSENCIAS.includes(
        roleId
      )
  )
}

/* =========================================================
   VERIFICAR GESTÃO DE EFETIVO
========================================================= */

async function verificarGestaoEfetivo(
  discordId
) {
  const membro =
    await buscarMembroDiscord(
      discordId
    )

  if (!membro) {
    return false
  }

  return membro.roles.some(
    (roleId) =>
      CARGOS_GESTAO_EFETIVO.includes(
        roleId
      )
  )
}

/* =========================================================
   VERIFICAR GESTÃO DE CURSOS
========================================================= */

async function verificarGestaoCursos(
  discordId
) {
  const membro =
    await buscarMembroDiscord(
      discordId
    )

  if (!membro) {
    return false
  }

  return membro.roles.some(
    (roleId) =>
      CARGOS_GESTAO_CURSOS.includes(
        roleId
      )
  )
}

/* =========================================================
   VERIFICAR GESTÃO DE EDITAIS
========================================================= */

async function verificarGestaoEditais(
  discordId
) {
  try {
    const membro =
      await buscarMembroDiscord(
        discordId
      )

    if (!membro) {
      return false
    }

    const cargos =
      Array.isArray(
        membro.roles
      )
        ? membro.roles
        : []

    return cargos.some(
      (cargoId) =>
        CARGOS_GESTAO_EDITAIS.includes(
          cargoId
        )
    )

  } catch (error) {
    console.error(
      "Erro ao verificar Gestão de Editais:",
      error
    )

    return false
  }
}


/* =========================================================
   MIDDLEWARE - GESTÃO DE EDITAIS
========================================================= */

async function exigirGestaoEditais(
  req,
  res,
  next
) {
  if (!req.session.user) {
    return res
      .status(401)
      .json({
        message:
          "Usuário não autenticado.",
      })
  }

  try {
    const autorizado =
      await verificarGestaoEditais(
        req.session.user.id
      )

    if (!autorizado) {
      return res
        .status(403)
        .json({
          message:
            "Você não possui permissão para gerenciar editais.",
        })
    }

    next()

  } catch (error) {
    console.error(
      "Erro ao validar Gestão de Editais:",
      error
    )

    res
      .status(500)
      .json({
        message:
          "Não foi possível validar sua permissão.",
      })
  }
}

/* =========================================================
   MIDDLEWARE - GESTÃO DE CURSOS
========================================================= */

async function exigirGestaoCursos(
  req,
  res,
  next
) {
  if (!req.session.user) {
    return res
      .status(401)
      .json({
        message:
          "Usuário não autenticado.",
      })
  }

  try {
    const autorizado =
      await verificarGestaoCursos(
        req.session.user.id
      )

    if (!autorizado) {
      return res
        .status(403)
        .json({
          message:
            "Você não possui permissão para gerenciar cursos.",
        })
    }

    next()
  } catch (error) {
    console.error(
      "Erro ao validar Gestão de Cursos:",
      error
    )

    res
      .status(500)
      .json({
        message:
          "Não foi possível validar suas permissões.",
      })
  }
}

async function obterPermissoesUsuario(
  discordId
) {
  try {
    const membro =
      await buscarMembroDiscord(
        discordId
      )

    if (!membro) {
      return {
        policial: false,
        gerenciarAusencias: false,
        gerenciarEfetivo: false,
        gerenciarCursos: false,
        gerenciarCorregedoria: false,
      }
    }

    const cargos =
      Array.isArray(
        membro.roles
      )
        ? membro.roles
        : []

    return {

        policial:
    cargos.includes(
      CARGO_POLICIAL
    ),


      gerenciarAusencias:
        cargos.some(
          (cargoId) =>
            CARGOS_GESTAO_AUSENCIAS.includes(
              cargoId
            )
        ),

      gerenciarEfetivo:
        cargos.some(
          (cargoId) =>
            CARGOS_GESTAO_EFETIVO.includes(
              cargoId
            )
        ),

      gerenciarCursos:
        cargos.some(
          (cargoId) =>
            CARGOS_GESTAO_CURSOS.includes(
              cargoId
            )
        ),

        gerenciarEditais:
  cargos.some(
    (cargoId) =>
      CARGOS_GESTAO_EDITAIS.includes(
        cargoId
      )
  ),

  gerenciarCorregedoria:
  cargos.some(
    (cargoId) =>
      CARGOS_CORREGEDORIA.includes(
        cargoId
      )
  ),
    }

  } catch (error) {
    console.error(
      "Erro ao obter permissões:",
      error
    )

    return {
      gerenciarAusencias: false,
      gerenciarEfetivo: false,
      gerenciarCursos: false,
    }
  }
}

/* =========================================================
   MIDDLEWARE - GESTÃO DE AUSÊNCIAS
========================================================= */

async function exigirGestaoAusencias(
  req,
  res,
  next
) {
  if (
    !req.session.user
  ) {
    return res
      .status(401)
      .json({
        message:
          "Usuário não autenticado.",
      })
  }

  try {
    const autorizado =
      await verificarGestaoAusencias(
        req.session.user.id
      )

    if (!autorizado) {
      return res
        .status(403)
        .json({
          message:
            "Você não possui permissão para analisar ausências.",
        })
    }

    next()
  } catch (error) {
    console.error(error)

    return res
      .status(500)
      .json({
        message:
          "Não foi possível validar suas permissões.",
      })
  }
}

/* =========================================================
   MIDDLEWARE - GESTÃO DE EFETIVO
========================================================= */

async function exigirGestaoEfetivo(
  req,
  res,
  next
) {
  if (
    !req.session.user
  ) {
    return res
      .status(401)
      .json({
        message:
          "Usuário não autenticado.",
      })
  }

  try {
    const autorizado =
      await verificarGestaoEfetivo(
        req.session.user.id
      )

    if (!autorizado) {
      return res
        .status(403)
        .json({
          message:
            "Você não possui permissão para gerenciar o efetivo.",
        })
    }

    next()
  } catch (error) {
    console.error(error)

    return res
      .status(500)
      .json({
        message:
          "Não foi possível validar suas permissões.",
      })
  }
}

/* =========================================================
   ROTA INICIAL
========================================================= */

app.get(
  "/",
  (req, res) => {
    res.send(
      "Servidor PMCE funcionando."
    )
  }
)

/* =========================================================
   EDITAIS - LISTAR
========================================================= */

app.get(
  "/api/editais",
  (req, res) => {
    if (!req.session.user) {
      return res
        .status(401)
        .json({
          message:
            "Usuário não autenticado.",
        })
    }

    try {
      const editais =
        db.prepare(`
          SELECT *
          FROM editais

          WHERE status != 'Rascunho'

          ORDER BY
            CASE
              WHEN status = 'Publicado'
              THEN 0

              WHEN status = 'Encerrado'
              THEN 1

              ELSE 2
            END,

            id DESC
        `).all()

      res.json(
        editais
      )

    } catch (error) {
      console.error(
        "Erro ao carregar editais:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível carregar os editais.",
      })
    }
  }
)

/* =========================================================
   EDITAL - DETALHES
========================================================= */

app.get(
  "/api/editais/:id",
  (req, res) => {
    if (!req.session.user) {
      return res
        .status(401)
        .json({
          message:
            "Usuário não autenticado.",
        })
    }

    try {
      const id =
        Number(
          req.params.id
        )

      if (
        !Number.isInteger(id)
      ) {
        return res
          .status(400)
          .json({
            message:
              "Edital inválido.",
          })
      }

      const edital =
        db.prepare(`
          SELECT *
          FROM editais
          WHERE id = ?
        `).get(id)

      if (!edital) {
        return res
          .status(404)
          .json({
            message:
              "Edital não encontrado.",
          })
      }

      res.json(
        edital
      )

    } catch (error) {
      console.error(
        "Erro ao carregar edital:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível carregar o edital.",
      })
    }
  }
)

/* =========================================================
   EDITAL - REALIZAR INSCRIÇÃO
========================================================= */

app.post(
  "/api/editais/:id/inscricoes",
  (req, res) => {
    if (!req.session.user) {
      return res
        .status(401)
        .json({
          message:
            "Usuário não autenticado.",
        })
    }

    try {
      const editalId =
        Number(
          req.params.id
        )

      if (
        !Number.isInteger(
          editalId
        )
      ) {
        return res.status(400).json({
          message:
            "Edital inválido.",
        })
      }

      const edital =
        db.prepare(`
          SELECT *
          FROM editais
          WHERE id = ?
        `).get(
          editalId
        )

      if (!edital) {
        return res.status(404).json({
          message:
            "Edital não encontrado.",
        })
      }

      if (
        edital.status !==
        "Publicado"
      ) {
        return res.status(400).json({
          message:
            "Este edital não está disponível para inscrições.",
        })
      }

      if (
        Number(
          edital.inscricoes_abertas
        ) !== 1
      ) {
        return res.status(400).json({
          message:
            "As inscrições deste edital estão fechadas.",
        })
      }


      /* =====================================
         VERIFICAR PRAZO
      ===================================== */

      if (
        edital.data_encerramento
      ) {
        const agora =
          new Date()

        const encerramento =
          new Date(
            edital.data_encerramento
          )

        if (
          agora >
          encerramento
        ) {
          return res.status(400).json({
            message:
              "O prazo de inscrição deste edital foi encerrado.",
          })
        }
      }


      /* =====================================
         JÁ INSCRITO
      ===================================== */

      const existente =
        db.prepare(`
          SELECT id
          FROM edital_inscricoes

          WHERE
            edital_id = ?
            AND discord_id = ?
        `).get(
          editalId,
          req.session.user.id
        )

      if (existente) {
        return res.status(409).json({
          message:
            "Você já realizou sua inscrição neste edital.",
        })
      }


      const {
        respostas,
      } = req.body


      const nome =
        req.session.user.globalName ||
        req.session.user.username ||
        "Usuário"


      const resultado =
        db.prepare(`
          INSERT INTO edital_inscricoes (
            edital_id,

            discord_id,
            discord_nome,
            discord_username,

            respostas,

            status
          )

          VALUES (
            ?,
            ?,
            ?,
            ?,
            ?,
            ?
          )
        `).run(
          editalId,

          req.session.user.id,

          nome,

          req.session.user.username ||
            null,

          JSON.stringify(
            respostas || {}
          ),

          "Pendente"
        )


      const inscricao =
        db.prepare(`
          SELECT *
          FROM edital_inscricoes
          WHERE id = ?
        `).get(
          resultado.lastInsertRowid
        )


      res.status(201).json(
        inscricao
      )

    } catch (error) {
      console.error(
        "Erro ao realizar inscrição:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível realizar sua inscrição.",
      })
    }
  }
)

/* =========================================================
   EDITAIS - MINHAS INSCRIÇÕES
========================================================= */

app.get(
  "/api/editais/minhas-inscricoes",
  (req, res) => {
    if (!req.session.user) {
      return res
        .status(401)
        .json({
          message:
            "Usuário não autenticado.",
        })
    }

    try {
      const inscricoes =
        db.prepare(`
          SELECT
            i.*,

            e.codigo,
            e.titulo,
            e.categoria,
            e.status AS edital_status

          FROM edital_inscricoes i

          INNER JOIN editais e
            ON e.id = i.edital_id

          WHERE
            i.discord_id = ?

          ORDER BY
            i.id DESC
        `).all(
          req.session.user.id
        )

      res.json(
        inscricoes
      )

    } catch (error) {
      console.error(
        "Erro ao carregar inscrições:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível carregar suas inscrições.",
      })
    }
  }
)

/* =========================================================
   ADMIN - EDITAIS
========================================================= */

app.get(
  "/api/admin/editais",
  exigirGestaoEditais,
  (req, res) => {
    try {
      const editais =
        db.prepare(`
          SELECT
            e.*,

            (
              SELECT COUNT(*)
              FROM edital_inscricoes i

              WHERE
                i.edital_id = e.id
            ) AS total_inscricoes

          FROM editais e

          ORDER BY
            e.id DESC
        `).all()

      res.json(
        editais
      )

    } catch (error) {
      console.error(
        "Erro ao carregar Gestão de Editais:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível carregar os editais.",
      })
    }
  }
)

/* =========================================================
   ADMIN - CRIAR EDITAL
========================================================= */

app.post(
  "/api/admin/editais",
  exigirGestaoEditais,
  (req, res) => {
    try {
      const {
        titulo,
        categoria,
        resumo,
        conteudo,

        status,

        inscricoes_abertas,

        data_publicacao,
        data_encerramento,

        link_externo,

        formulario,
      } = req.body


      if (
        !titulo?.trim()
      ) {
        return res.status(400).json({
          message:
            "Informe o título do edital.",
        })
      }


      if (
        !conteudo?.trim()
      ) {
        return res.status(400).json({
          message:
            "Informe o conteúdo do edital.",
        })
      }


      const categoriasPermitidas = [
        "Processo Seletivo",
        "Curso",
        "Convocação",
        "Comunicado",
        "Processo Interno",
      ]


      const categoriaFinal =
        categoriasPermitidas.includes(
          categoria
        )
          ? categoria
          : "Processo Seletivo"


      const statusPermitidos = [
        "Rascunho",
        "Publicado",
        "Encerrado",
        "Arquivado",
      ]


      const statusFinal =
        statusPermitidos.includes(
          status
        )
          ? status
          : "Rascunho"


      const nomeResponsavel =
        req.session.user.globalName ||
        req.session.user.username ||
        "Administrador"


      const codigoTemporario =
        `TEMP-EDT-${Date.now()}-${Math.round(
          Math.random() *
          1e9
        )}`


      const resultado =
        db.prepare(`
          INSERT INTO editais (
            codigo,

            titulo,
            categoria,

            resumo,
            conteudo,

            status,

            inscricoes_abertas,

            data_publicacao,
            data_encerramento,

            link_externo,

            formulario,

            criado_por_id,
            criado_por_nome
          )

          VALUES (
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?
          )
        `).run(
          codigoTemporario,

          titulo.trim(),

          categoriaFinal,

          resumo?.trim() ||
            null,

          conteudo.trim(),

          statusFinal,

          inscricoes_abertas
            ? 1
            : 0,

          data_publicacao ||
            null,

          data_encerramento ||
            null,

          link_externo?.trim() ||
            null,

          JSON.stringify(
            formulario || []
          ),

          req.session.user.id,

          nomeResponsavel
        )


      const codigo =
        gerarCodigoEdital(
          resultado.lastInsertRowid
        )


      db.prepare(`
        UPDATE editais
        SET codigo = ?
        WHERE id = ?
      `).run(
        codigo,
        resultado.lastInsertRowid
      )


      const edital =
        db.prepare(`
          SELECT *
          FROM editais
          WHERE id = ?
        `).get(
          resultado.lastInsertRowid
        )


      registrarAtividade({
        tipo:
          "edital",

        titulo:
          "Edital cadastrado",

        descricao:
          `${nomeResponsavel} cadastrou ${codigo} — ${titulo.trim()}.`,

        usuarioId:
          req.session.user.id,

        usuarioNome:
          nomeResponsavel,
      })


      res.status(201).json(
        edital
      )

    } catch (error) {
      console.error(
        "Erro ao cadastrar edital:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível cadastrar o edital.",
      })
    }
  }
)

/* =========================================================
   ADMIN - EDITAR EDITAL
========================================================= */

app.put(
  "/api/admin/editais/:id",
  exigirGestaoEditais,
  (req, res) => {
    try {
      const id =
        Number(
          req.params.id
        )


      if (
        !Number.isInteger(id)
      ) {
        return res.status(400).json({
          message:
            "Edital inválido.",
        })
      }


      const edital =
        db.prepare(`
          SELECT *
          FROM editais
          WHERE id = ?
        `).get(id)


      if (!edital) {
        return res.status(404).json({
          message:
            "Edital não encontrado.",
        })
      }


      const {
        titulo,
        categoria,
        resumo,
        conteudo,

        status,

        inscricoes_abertas,

        data_publicacao,
        data_encerramento,

        link_externo,

        formulario,
      } = req.body


      if (
        !titulo?.trim() ||
        !conteudo?.trim()
      ) {
        return res.status(400).json({
          message:
            "Título e conteúdo são obrigatórios.",
        })
      }


      const statusPermitidos = [
        "Rascunho",
        "Publicado",
        "Encerrado",
        "Arquivado",
      ]


      if (
        !statusPermitidos.includes(
          status
        )
      ) {
        return res.status(400).json({
          message:
            "Status inválido.",
        })
      }


      db.prepare(`
        UPDATE editais

        SET
          titulo = ?,
          categoria = ?,

          resumo = ?,
          conteudo = ?,

          status = ?,

          inscricoes_abertas = ?,

          data_publicacao = ?,
          data_encerramento = ?,

          link_externo = ?,

          formulario = ?,

          atualizado_em =
            CURRENT_TIMESTAMP

        WHERE id = ?
      `).run(
        titulo.trim(),

        categoria ||
          edital.categoria,

        resumo?.trim() ||
          null,

        conteudo.trim(),

        status,

        inscricoes_abertas
          ? 1
          : 0,

        data_publicacao ||
          null,

        data_encerramento ||
          null,

        link_externo?.trim() ||
          null,

        JSON.stringify(
          formulario || []
        ),

        id
      )


      const atualizado =
        db.prepare(`
          SELECT *
          FROM editais
          WHERE id = ?
        `).get(id)


      registrarAtividade({
        tipo:
          "edital_atualizado",

        titulo:
          "Edital atualizado",

        descricao:
          `${atualizado.codigo} teve seus dados atualizados.`,

        usuarioId:
          req.session.user.id,

        usuarioNome:
          req.session.user.globalName ||
          req.session.user.username,
      })


      res.json(
        atualizado
      )

    } catch (error) {
      console.error(
        "Erro ao editar edital:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível atualizar o edital.",
      })
    }
  }
)

/* =========================================================
   ADMIN - INSCRITOS
========================================================= */

app.get(
  "/api/admin/editais/:id/inscricoes",
  exigirGestaoEditais,
  (req, res) => {
    try {
      const editalId =
        Number(
          req.params.id
        )


      const inscritos =
        db.prepare(`
          SELECT *
          FROM edital_inscricoes

          WHERE
            edital_id = ?

          ORDER BY
            id DESC
        `).all(
          editalId
        )


      res.json(
        inscritos
      )

    } catch (error) {
      console.error(
        "Erro ao carregar inscritos:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível carregar os inscritos.",
      })
    }
  }
)

/* =========================================================
   ADMIN - ANALISAR INSCRIÇÃO
========================================================= */

app.patch(
  "/api/admin/editais/inscricoes/:id",
  exigirGestaoEditais,
  (req, res) => {
    try {
      const id =
        Number(
          req.params.id
        )


      const {
        status,
        observacoes,
      } = req.body


      const statusPermitidos = [
        "Pendente",
        "Em análise",
        "Aprovado",
        "Reprovado",
      ]


      if (
        !statusPermitidos.includes(
          status
        )
      ) {
        return res.status(400).json({
          message:
            "Status inválido.",
        })
      }


      const inscricao =
        db.prepare(`
          SELECT *
          FROM edital_inscricoes
          WHERE id = ?
        `).get(id)


      if (!inscricao) {
        return res.status(404).json({
          message:
            "Inscrição não encontrada.",
        })
      }


      const responsavel =
        req.session.user.globalName ||
        req.session.user.username ||
        "Administrador"


      db.prepare(`
        UPDATE edital_inscricoes

        SET
          status = ?,

          observacoes_admin = ?,

          analisado_por_id = ?,
          analisado_por_nome = ?,

          atualizado_em =
            CURRENT_TIMESTAMP

        WHERE id = ?
      `).run(
        status,

        observacoes?.trim() ||
          null,

        req.session.user.id,

        responsavel,

        id
      )


      const atualizada =
        db.prepare(`
          SELECT *
          FROM edital_inscricoes
          WHERE id = ?
        `).get(id)


      res.json(
        atualizada
      )

    } catch (error) {
      console.error(
        "Erro ao analisar inscrição:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível atualizar a inscrição.",
      })
    }
  }
)

/* =========================================================
   LOGIN DISCORD
========================================================= */

app.get(
  "/auth/discord",
  (req, res) => {
    const params =
      new URLSearchParams({
        client_id:
          process.env
            .DISCORD_CLIENT_ID,

        response_type:
          "code",

        redirect_uri:
          process.env
            .DISCORD_REDIRECT_URI,

        scope:
          "identify",
      })

    res.redirect(
      `https://discord.com/oauth2/authorize?${params.toString()}`
    )
  }
)

/* =========================================================
   CALLBACK DISCORD
========================================================= */

app.get(
  "/auth/discord/callback",
  async (req, res) => {
    const code =
      req.query.code

    if (!code) {
      return res
        .status(400)
        .send(
          "Código do Discord não recebido."
        )
    }

    try {
      const tokenResponse =
        await fetch(
          "https://discord.com/api/oauth2/token",
          {
            method:
              "POST",

            headers: {
              "Content-Type":
                "application/x-www-form-urlencoded",
            },

            body:
              new URLSearchParams({
                client_id:
                  process.env
                    .DISCORD_CLIENT_ID,

                client_secret:
                  process.env
                    .DISCORD_CLIENT_SECRET,

                grant_type:
                  "authorization_code",

                code,

                redirect_uri:
                  process.env
                    .DISCORD_REDIRECT_URI,
              }),
          }
        )

      const tokenData =
        await tokenResponse.json()

      if (
        !tokenResponse.ok
      ) {
        console.error(
          tokenData
        )

        return res
          .status(500)
          .send(
            "Erro ao obter token do Discord."
          )
      }

      const userResponse =
        await fetch(
          "https://discord.com/api/users/@me",
          {
            headers: {
              Authorization:
                `Bearer ${tokenData.access_token}`,
            },
          }
        )

      const user =
        await userResponse.json()

      if (
        !userResponse.ok
      ) {
        console.error(user)

        return res
          .status(500)
          .send(
            "Erro ao buscar usuário do Discord."
          )
      }

      const avatarUrl =
        user.avatar
          ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`
          : null

      req.session.user = {
        id:
          user.id,

        username:
          user.username,

        globalName:
          user.global_name,

        avatar:
          avatarUrl,
      }

      req.session.save(
        (error) => {
          if (error) {
            console.error(
              error
            )

            return res
              .status(500)
              .send(
                "Erro ao criar sessão."
              )
          }

          res.redirect(
            `${process.env.FRONTEND_URL}/painel`
          )
        }
      )
    } catch (error) {
      console.error(
        error
      )

      res
        .status(500)
        .send(
          "Erro interno no login."
        )
    }
  }
)

/* =========================================================
   AUTH ME
========================================================= */

app.get(
  "/auth/me",
  async (req, res) => {
    if (
      !req.session.user
    ) {
      return res
        .status(401)
        .json({
          authenticated:
            false,
        })
    }

    try {
      const permissions =
  await obterPermissoesUsuario(
    req.session.user.id
  )

      res.json({
        authenticated:
          true,

        user:
          req.session.user,

        permissions,
      })
    } catch (error) {
      console.error(
        error
      )

      res.json({
        authenticated:
          true,

        user:
          req.session.user,

        permissions: {
  policial: false,
  gerenciarAusencias: false,
  gerenciarEfetivo: false,
  gerenciarCursos: false,
  gerenciarEditais: false,
  gerenciarCorregedoria: false,
},
      })
    }
  }
)

/* =========================================================
   LOGOUT
========================================================= */

app.post(
  "/auth/logout",
  (req, res) => {
    req.session.destroy(
      (error) => {
        if (error) {
          return res
            .status(500)
            .json({
              message:
                "Erro ao sair.",
            })
        }

        res.clearCookie(
          "connect.sid"
        )

        res.json({
          message:
            "Logout realizado.",
        })
      }
    )
  }
)

/* =========================================================
   PERFIL DO POLICIAL
========================================================= */

app.get(
  "/api/perfil",
  (req, res) => {
    if (
      !req.session.user
    ) {
      return res
        .status(401)
        .json({
          message:
            "Usuário não autenticado.",
        })
    }

    const perfil =
      db.prepare(`
        SELECT *
        FROM policiais
        WHERE discord_id = ?
      `).get(
        req.session.user.id
      )

    if (!perfil) {
      return res.json({
        discord_id:
          req.session.user.id,

        qra:
          null,

        rg:
          null,

        patente:
          null,

        subdivisao:
          null,

        situacao:
          "Ativo",
      })
    }

    res.json(
      perfil
    )
  }
)

/* =========================================================
   ATUALIZAR PRÓPRIO PERFIL
========================================================= */

app.put(
  "/api/perfil",
  (req, res) => {
    if (
      !req.session.user
    ) {
      return res
        .status(401)
        .json({
          message:
            "Usuário não autenticado.",
        })
    }

    const {
      qra,
      rg,
      patente,
      subdivisao,
    } = req.body

    db.prepare(`
      INSERT INTO policiais (
        discord_id,
        qra,
        rg,
        patente,
        subdivisao
      )

      VALUES (
        ?,
        ?,
        ?,
        ?,
        ?
      )

      ON CONFLICT(discord_id)
      DO UPDATE SET

        qra =
          excluded.qra,

        rg =
          excluded.rg,

        patente =
          excluded.patente,

        subdivisao =
          excluded.subdivisao,

        atualizado_em =
          CURRENT_TIMESTAMP
    `).run(
      req.session.user.id,

      qra ||
        null,

      rg ||
        null,

      patente ||
        null,

      subdivisao ||
        null
    )

    const perfilAtualizado =
      db.prepare(`
        SELECT *
        FROM policiais
        WHERE discord_id = ?
      `).get(
        req.session.user.id
      )

    res.json(
      perfilAtualizado
    )
  }
)

/* =========================================================
   AUSÊNCIAS DO USUÁRIO
========================================================= */

app.get(
  "/api/ausencias",
  (req, res) => {
    if (
      !req.session.user
    ) {
      return res
        .status(401)
        .json({
          message:
            "Usuário não autenticado.",
        })
    }

    const ausencias =
      db.prepare(`
        SELECT *
        FROM ausencias

        WHERE discord_id = ?

        ORDER BY
          id DESC
      `).all(
        req.session.user.id
      )

    res.json(
      ausencias
    )
  }
)

/* =========================================================
   CRIAR AUSÊNCIA
========================================================= */

app.post(
  "/api/ausencias",
  (req, res) => {
    if (
      !req.session.user
    ) {
      return res
        .status(401)
        .json({
          message:
            "Usuário não autenticado.",
        })
    }

    const {
      inicio,
      fim,
      motivo,
      observacoes,
      solicitacao_origem_id,
    } = req.body

    if (
      !inicio ||
      !fim ||
      !motivo
    ) {
      return res
        .status(400)
        .json({
          message:
            "Data de início, retorno e motivo são obrigatórios.",
        })
    }

    if (
      fim < inicio
    ) {
      return res
        .status(400)
        .json({
          message:
            "A data de retorno não pode ser anterior à data de início.",
        })
    }

    let solicitacaoOrigemId =
      null

    if (
      solicitacao_origem_id !==
        undefined &&
      solicitacao_origem_id !==
        null
    ) {
      solicitacaoOrigemId =
        Number(
          solicitacao_origem_id
        )

      if (
        !Number.isInteger(
          solicitacaoOrigemId
        )
      ) {
        return res
          .status(400)
          .json({
            message:
              "Solicitação de origem inválida.",
          })
      }

      const solicitacaoOrigem =
        db.prepare(`
          SELECT
            id,
            discord_id,
            status
          FROM ausencias
          WHERE id = ?
        `).get(
          solicitacaoOrigemId
        )

      if (
        !solicitacaoOrigem ||
        solicitacaoOrigem
          .discord_id !==
          req.session.user.id
      ) {
        return res
          .status(404)
          .json({
            message:
              "Solicitação original não encontrada.",
          })
      }

      if (
        solicitacaoOrigem
          .status !==
        "Recusada"
      ) {
        return res
          .status(409)
          .json({
            message:
              "Somente solicitações recusadas podem ser retificadas.",
          })
      }
    }

    const resultado =
      db.prepare(`
        INSERT INTO ausencias (
          discord_id,
          inicio,
          fim,
          motivo,
          observacoes,
          status,
          solicitacao_origem_id
        )

        VALUES (
          ?,
          ?,
          ?,
          ?,
          ?,
          ?,
          ?
        )
      `).run(
        req.session.user.id,
        inicio,
        fim,
        motivo,
        observacoes ||
          "",
        "Pendente",
        solicitacaoOrigemId
      )

    const novaAusencia =
      db.prepare(`
        SELECT *
        FROM ausencias
        WHERE id = ?
      `).get(
        resultado.lastInsertRowid
      )

    registrarAtividade({
      tipo:
        "ausencia",

      titulo:
        "Solicitação de ausência",

      descricao:
        solicitacaoOrigemId
          ? `${req.session.user.globalName || req.session.user.username} enviou uma retificação da solicitação AUS-${String(solicitacaoOrigemId).padStart(4, "0")}.`
          : `${req.session.user.globalName || req.session.user.username} enviou uma nova solicitação de ausência.`,

      usuarioId:
        req.session.user.id,

      usuarioNome:
        req.session.user.globalName ||
        req.session.user.username,
    })

    res
      .status(201)
      .json(
        novaAusencia
      )
  }
)

/* =========================================================
   ADMIN - LISTAR AUSÊNCIAS
========================================================= */

app.get(
  "/api/admin/ausencias",
  exigirGestaoAusencias,
  async (req, res) => {
    try {
      const ausencias =
        db.prepare(`
          SELECT *
          FROM ausencias

          ORDER BY

            CASE

              WHEN status = 'Pendente'
              THEN 0

              ELSE 1

            END,

            id DESC
        `).all()

      const idsUnicos = [
        ...new Set(
          ausencias.map(
            (item) =>
              item.discord_id
          )
        ),
      ]

      const perfis = {}

      await Promise.all(
        idsUnicos.map(
          async (
            discordId
          ) => {
            try {
              perfis[
                discordId
              ] =
                await montarPerfilDiscord(
                  discordId
                )
            } catch (
              error
            ) {
              console.error(
                "Erro ao buscar usuário:",
                discordId,
                error
              )

              perfis[
                discordId
              ] = {
                discordId,

                nome:
                  "Usuário desconhecido",

                username:
                  "",

                avatar:
                  null,
              }
            }
          }
        )
      )

      const resultado =
        ausencias.map(
          (item) => ({
            ...item,

            usuario:
              perfis[
                item.discord_id
              ],
          })
        )

      res.json(
        resultado
      )
    } catch (error) {
      console.error(
        error
      )

      res
        .status(500)
        .json({
          message:
            "Erro ao carregar ausências.",
        })
    }
  }
)

/* =========================================================
   ADMIN - ANALISAR AUSÊNCIA
========================================================= */

app.patch(
  "/api/admin/ausencias/:id/status",
  exigirGestaoAusencias,
  async (req, res) => {
    try {
      const id =
        Number(
          req.params.id
        )

      const {
        status,
        observacao,
      } = req.body

      if (
        !Number.isInteger(
          id
        )
      ) {
        return res
          .status(400)
          .json({
            message:
              "Solicitação inválida.",
          })
      }

      if (
        ![
          "Aprovada",
          "Recusada",
        ].includes(
          status
        )
      ) {
        return res
          .status(400)
          .json({
            message:
              "Status inválido.",
          })
      }

      const observacaoLimpa =
        typeof observacao ===
        "string"
          ? observacao.trim()
          : ""

      if (
        status ===
          "Recusada" &&
        !observacaoLimpa
      ) {
        return res
          .status(400)
          .json({
            message:
              "Informe o motivo da recusa.",
          })
      }

      const ausencia =
        db.prepare(`
          SELECT *
          FROM ausencias
          WHERE id = ?
        `).get(id)

      if (!ausencia) {
        return res
          .status(404)
          .json({
            message:
              "Solicitação não encontrada.",
          })
      }

      if (
        ausencia.status !==
        "Pendente"
      ) {
        return res
          .status(409)
          .json({
            message:
              "Esta solicitação já foi analisada.",
          })
      }

      const membroResponsavel =
        await buscarMembroDiscord(
          req.session.user.id
        )

      const nomeResponsavel =
        membroResponsavel
          ?.nick ||

        membroResponsavel
          ?.user
          ?.global_name ||

        membroResponsavel
          ?.user
          ?.username ||

        req.session.user
          .globalName ||

        req.session.user
          .username ||

        "Administrador"

      const analisadoEm =
        new Date()
          .toISOString()

      db.prepare(`
        UPDATE ausencias

        SET
          status = ?,

          analisado_por_id = ?,

          analisado_por_nome = ?,

          analisado_em = ?,

          observacao_analise = ?

        WHERE id = ?
      `).run(
        status,

        req.session.user.id,

        nomeResponsavel,

        analisadoEm,

        observacaoLimpa ||
          null,

        id
      )

      const atualizada =
        db.prepare(`
          SELECT *
          FROM ausencias
          WHERE id = ?
        `).get(id)

      /* ================================
         ATIVIDADE
      ================================ */

      registrarAtividade({
        tipo:
          status === "Aprovada"
            ? "ausencia_aprovada"
            : "ausencia_recusada",

        titulo:
          status === "Aprovada"
            ? "Ausência aprovada"
            : "Ausência recusada",

        descricao:
          `${nomeResponsavel} ${
            status === "Aprovada"
              ? "aprovou"
              : "recusou"
          } a solicitação ${String(
            id
          ).padStart(
            4,
            "0"
          )}.`,

        usuarioId:
          req.session.user.id,

        usuarioNome:
          nomeResponsavel,
      })

      res.json(
        atualizada
      )
    } catch (error) {
      console.error(
        "Erro ao analisar ausência:",
        error
      )

      res
        .status(500)
        .json({
          message:
            "Não foi possível analisar a solicitação.",
        })
    }
  }
)

/* =========================================================
   ADMIN - LISTAR EFETIVO
========================================================= */

app.get(
  "/api/admin/efetivo",
  exigirGestaoEfetivo,
  async (req, res) => {
    try {
      const policiais =
        db.prepare(`
          SELECT *
          FROM policiais

          ORDER BY

            CASE

              WHEN situacao = 'Ativo'
              THEN 0

              ELSE 1

            END,

            qra ASC
        `).all()

      const resultado =
        await Promise.all(
          policiais.map(
            async (
              policial
            ) => {
              try {
                const usuario =
                  await montarPerfilDiscord(
                    policial.discord_id
                  )

                return {
                  ...policial,

                  usuario,
                }
              } catch (
                error
              ) {
                console.error(
                  "Erro ao carregar membro:",
                  policial.discord_id,
                  error
                )

                return {
                  ...policial,

                  usuario: {
                    discordId:
                      policial.discord_id,

                    nome:
                      policial.qra ||
                      "Usuário",

                    username:
                      "",

                    avatar:
                      null,
                  },
                }
              }
            }
          )
        )

      res.json(
        resultado
      )
    } catch (error) {
      console.error(
        "Erro ao carregar efetivo:",
        error
      )

      res
        .status(500)
        .json({
          message:
            "Não foi possível carregar o efetivo.",
        })
    }
  }
)

/* =========================================================
   ADMIN - CADASTRAR / ATUALIZAR EFETIVO
========================================================= */

app.put(
  "/api/admin/efetivo/:discordId",
  exigirGestaoEfetivo,
  async (req, res) => {
    try {
      const discordId =
        String(
          req.params.discordId ||
          ""
        ).trim()

      const {
        qra,
        rg,
        patente,
        subdivisao,
        situacao,
      } = req.body

      if (!discordId) {
        return res
          .status(400)
          .json({
            message:
              "Discord ID inválido.",
          })
      }

      if (
        !qra?.trim() ||
        !rg?.trim() ||
        !patente?.trim()
      ) {
        return res
          .status(400)
          .json({
            message:
              "QRA, RG e patente são obrigatórios.",
          })
      }

      const membro =
        await buscarMembroDiscord(
          discordId
        )

      if (!membro) {
        return res
          .status(404)
          .json({
            message:
              "Este usuário não foi encontrado no servidor do Discord.",
          })
      }

      const situacoesPermitidas = [
        "Ativo",
        "Ausente",
        "Afastado",
        "Inativo",
      ]

      const situacaoFinal =
        situacoesPermitidas.includes(
          situacao
        )
          ? situacao
          : "Ativo"

      db.prepare(`
        INSERT INTO policiais (
          discord_id,
          qra,
          rg,
          patente,
          subdivisao,
          situacao
        )

        VALUES (
          ?,
          ?,
          ?,
          ?,
          ?,
          ?
        )

        ON CONFLICT(discord_id)
        DO UPDATE SET

          qra =
            excluded.qra,

          rg =
            excluded.rg,

          patente =
            excluded.patente,

          subdivisao =
            excluded.subdivisao,

          situacao =
            excluded.situacao,

          atualizado_em =
            CURRENT_TIMESTAMP
      `).run(
        discordId,

        qra.trim(),

        rg.trim(),

        patente.trim(),

        subdivisao?.trim() ||
          null,

        situacaoFinal
      )

      const policial =
        db.prepare(`
          SELECT *
          FROM policiais
          WHERE discord_id = ?
        `).get(
          discordId
        )

      const usuario =
        await montarPerfilDiscord(
          discordId
        )

      /* ================================
         ATIVIDADE
      ================================ */

      registrarAtividade({
        tipo:
          "efetivo",

        titulo:
          "Efetivo atualizado",

        descricao:
          `${qra.trim()} teve os dados do efetivo atualizados.`,

        usuarioId:
          req.session.user.id,

        usuarioNome:
          req.session.user.globalName ||
          req.session.user.username,
      })

      res.json({
        ...policial,

        usuario,
      })
    } catch (error) {
      console.error(
        "Erro ao salvar policial:",
        error
      )

      res
        .status(500)
        .json({
          message:
            "Não foi possível salvar os dados do policial.",
        })
    }
  }
)

/* =========================================================
   ADMIN - REMOVER DO EFETIVO
========================================================= */

app.delete(
  "/api/admin/efetivo/:discordId",
  exigirGestaoEfetivo,
  (req, res) => {
    try {
      const discordId =
        String(
          req.params.discordId ||
          ""
        ).trim()

      if (!discordId) {
        return res
          .status(400)
          .json({
            message:
              "Discord ID inválido.",
          })
      }

      const policial =
        db.prepare(`
          SELECT *
          FROM policiais
          WHERE discord_id = ?
        `).get(
          discordId
        )

      if (!policial) {
        return res
          .status(404)
          .json({
            message:
              "Policial não encontrado.",
          })
      }

      const resultado =
        db.prepare(`
          DELETE FROM policiais
          WHERE discord_id = ?
        `).run(
          discordId
        )

      if (
        resultado.changes ===
        0
      ) {
        return res
          .status(404)
          .json({
            message:
              "Policial não encontrado.",
          })
      }

      registrarAtividade({
        tipo:
          "efetivo_removido",

        titulo:
          "Policial removido do efetivo",

        descricao:
          `${policial.qra || "Um policial"} foi removido do efetivo.`,

        usuarioId:
          req.session.user.id,

        usuarioNome:
          req.session.user.globalName ||
          req.session.user.username,
      })

      res.json({
        message:
          "Policial removido do efetivo.",
      })
    } catch (error) {
      console.error(
        "Erro ao remover policial:",
        error
      )

      res
        .status(500)
        .json({
          message:
            "Não foi possível remover o policial.",
        })
    }
  }
)

/* =========================================================
   DASHBOARD - RESUMO
========================================================= */

app.get(
  "/api/dashboard/resumo",
  (req, res) => {
    if (
      !req.session.user
    ) {
      return res
        .status(401)
        .json({
          message:
            "Usuário não autenticado.",
        })
    }

    try {
      const totalEfetivo =
        db.prepare(`
          SELECT
            COUNT(*) AS total

          FROM policiais
        `).get().total

      const policiaisAtivos =
        db.prepare(`
          SELECT
            COUNT(*) AS total

          FROM policiais

          WHERE situacao = 'Ativo'
        `).get().total

      const ausenciasPendentes =
        db.prepare(`
          SELECT
            COUNT(*) AS total

          FROM ausencias

          WHERE status = 'Pendente'
        `).get().total

      const subdivisoes =
        db.prepare(`
          SELECT
            COUNT(
              DISTINCT subdivisao
            ) AS total

          FROM policiais

          WHERE
            subdivisao IS NOT NULL

            AND
            TRIM(subdivisao) != ''
        `).get().total

      res.json({
        totalEfetivo,

        policiaisAtivos,

        ausenciasPendentes,

        subdivisoes,
      })
    } catch (error) {
      console.error(
        "Erro ao carregar dashboard:",
        error
      )

      res
        .status(500)
        .json({
          message:
            "Não foi possível carregar os dados do dashboard.",
        })
    }
  }
)

/* =========================================================
   DASHBOARD - ATIVIDADES RECENTES
========================================================= */

app.get(
  "/api/dashboard/atividades",
  (req, res) => {
    if (
      !req.session.user
    ) {
      return res
        .status(401)
        .json({
          message:
            "Usuário não autenticado.",
        })
    }

    try {
      const atividades =
        db.prepare(`
          SELECT *
          FROM atividades

          ORDER BY
            id DESC

          LIMIT 8
        `).all()

      res.json(
        atividades
      )
    } catch (error) {
      console.error(
        "Erro ao carregar atividades:",
        error
      )

      res
        .status(500)
        .json({
          message:
            "Não foi possível carregar as atividades.",
        })
    }
  }
)

/* =========================================================
   APREENSÕES - LISTAR
========================================================= */

app.get(
  "/api/apreensoes",
  (req, res) => {
    if (
      !req.session.user
    ) {
      return res
        .status(401)
        .json({
          message:
            "Usuário não autenticado.",
        })
    }

    try {
      const apreensoes =
        db.prepare(`
          SELECT *
          FROM apreensoes

          ORDER BY
            id DESC
        `).all()

      res.json(
        apreensoes
      )
    } catch (error) {
      console.error(
        "Erro ao carregar apreensões:",
        error
      )

      res
        .status(500)
        .json({
          message:
            "Não foi possível carregar as apreensões.",
        })
    }
  }
)

/* =========================================================
   APREENSÕES - REGISTRAR
========================================================= */

app.post(
  "/api/apreensoes",

  upload.fields([
    {
      name:
        "foto_individuo",

      maxCount:
        1,
    },

    {
      name:
        "foto_inventario",

      maxCount:
        1,
    },
  ]),

  async (
    req,
    res
  ) => {
    if (
      !req.session.user
    ) {
      return res
        .status(401)
        .json({
          message:
            "Usuário não autenticado.",
        })
    }

    try {
      const {
        suspeito_nome,
        suspeito_rg,
        local,
        tipo,
        itens,
        equipe,
        observacoes,
      } = req.body

      /* =====================================
         VALIDAÇÕES
      ===================================== */

      if (
        !local?.trim()
      ) {
        return res
          .status(400)
          .json({
            message:
              "Informe o local da ocorrência.",
          })
      }

      if (
        !tipo?.trim()
      ) {
        return res
          .status(400)
          .json({
            message:
              "Informe o tipo da apreensão.",
          })
      }

      if (
        !itens?.trim()
      ) {
        return res
          .status(400)
          .json({
            message:
              "Informe os itens apreendidos.",
          })
      }

      /* =====================================
         IMAGENS
      ===================================== */

      const fotoIndividuo =
        req.files
          ?.foto_individuo?.[0]

      const fotoInventario =
        req.files
          ?.foto_inventario?.[0]

      const caminhoFotoIndividuo =
        fotoIndividuo
          ? `/uploads/apreensoes/${fotoIndividuo.filename}`
          : null

      const caminhoFotoInventario =
        fotoInventario
          ? `/uploads/apreensoes/${fotoInventario.filename}`
          : null

      /* =====================================
         RESPONSÁVEL
      ===================================== */

      const perfil =
        db.prepare(`
          SELECT *
          FROM policiais

          WHERE discord_id = ?
        `).get(
          req.session.user.id
        )

      const responsavelNome =
        perfil?.qra ||
        req.session.user
          .globalName ||
        req.session.user
          .username

      /* =====================================
         PROTOCOLO TEMPORÁRIO
      ===================================== */

      const protocoloTemporario =
        `TEMP-${Date.now()}-${Math.round(
          Math.random() *
            1e9
        )}`

      /* =====================================
         SALVAR REGISTRO
      ===================================== */

      const resultado =
        db.prepare(`
          INSERT INTO apreensoes (
            protocolo,

            responsavel_id,
            responsavel_nome,

            suspeito_nome,
            suspeito_rg,

            local,
            tipo,

            itens,
            equipe,

            observacoes,

            foto_individuo,
            foto_inventario,

            status
          )

          VALUES (
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?
          )
        `).run(
          protocoloTemporario,

          req.session.user.id,

          responsavelNome,

          suspeito_nome
            ?.trim() ||
            null,

          suspeito_rg
            ?.trim() ||
            null,

          local.trim(),

          tipo.trim(),

          itens.trim(),

          equipe
            ?.trim() ||
            null,

          observacoes
            ?.trim() ||
            null,

          caminhoFotoIndividuo,

          caminhoFotoInventario,

          "Registrada"
        )

      /* =====================================
         PROTOCOLO DEFINITIVO
      ===================================== */

      const protocolo =
        gerarProtocoloApreensao(
          resultado
            .lastInsertRowid
        )

      db.prepare(`
        UPDATE apreensoes

        SET protocolo = ?

        WHERE id = ?
      `).run(
        protocolo,

        resultado
          .lastInsertRowid
      )

      /* =====================================
         BUSCAR REGISTRO CRIADO
      ===================================== */

      const novaApreensao =
        db.prepare(`
          SELECT *
          FROM apreensoes

          WHERE id = ?
        `).get(
          resultado
            .lastInsertRowid
        )

      /* =====================================
         ATIVIDADE NO DASHBOARD
      ===================================== */

      registrarAtividade({
        tipo:
          "apreensao",

        titulo:
          "Apreensão registrada",

        descricao:
          `${responsavelNome} registrou a apreensão ${protocolo}.`,

        usuarioId:
          req.session.user.id,

        usuarioNome:
          responsavelNome,
      })

      res
        .status(201)
        .json(
          novaApreensao
        )

    } catch (error) {
      console.error(
        "Erro ao registrar apreensão:",
        error
      )

      res
        .status(500)
        .json({
          message:
            "Não foi possível registrar a apreensão.",
        })
    }
  }
)

/* =========================================================
   APREENSÕES - DETALHES
========================================================= */

app.get(
  "/api/apreensoes/:id",
  (req, res) => {
    if (
      !req.session.user
    ) {
      return res
        .status(401)
        .json({
          message:
            "Usuário não autenticado.",
        })
    }

    try {
      const id =
        Number(
          req.params.id
        )

      if (
        !Number.isInteger(
          id
        )
      ) {
        return res
          .status(400)
          .json({
            message:
              "Apreensão inválida.",
          })
      }

      const apreensao =
        db.prepare(`
          SELECT *
          FROM apreensoes

          WHERE id = ?
        `).get(
          id
        )

      if (
        !apreensao
      ) {
        return res
          .status(404)
          .json({
            message:
              "Apreensão não encontrada.",
          })
      }

      res.json(
        apreensao
      )

    } catch (error) {
      console.error(
        "Erro ao carregar apreensão:",
        error
      )

      res
        .status(500)
        .json({
          message:
            "Não foi possível carregar a apreensão.",
        })
    }
  }
)

/* =========================================================
   PROCURADOS - LISTAR
========================================================= */

app.get(
  "/api/procurados",
  (req, res) => {
    if (
      !req.session.user
    ) {
      return res
        .status(401)
        .json({
          message:
            "Usuário não autenticado.",
        })
    }

    try {
      const procurados =
        db.prepare(`
          SELECT *
          FROM procurados

          ORDER BY

            CASE
              WHEN status = 'Procurado'
              THEN 0

              ELSE 1
            END,

            id DESC
        `).all()

      res.json(
        procurados
      )

    } catch (error) {
      console.error(
        "Erro ao carregar procurados:",
        error
      )

      res
        .status(500)
        .json({
          message:
            "Não foi possível carregar os procurados.",
        })
    }
  }
)

/* =========================================================
   PROCURADOS - CADASTRAR
========================================================= */

app.post(
  "/api/procurados",

  uploadProcurados.single(
    "foto"
  ),

  (req, res) => {
    if (
      !req.session.user
    ) {
      return res
        .status(401)
        .json({
          message:
            "Usuário não autenticado.",
        })
    }

    try {
      const {
        nome,
        rg,
        motivo,
        prioridade,
        observacoes,
      } = req.body

      if (
        !nome?.trim()
      ) {
        return res
          .status(400)
          .json({
            message:
              "Informe o nome do indivíduo.",
          })
      }

      if (
        !motivo?.trim()
      ) {
        return res
          .status(400)
          .json({
            message:
              "Informe o motivo da procura.",
          })
      }

      const prioridadesPermitidas = [
        "Baixa",
        "Normal",
        "Alta",
        "Crítica",
      ]

      const prioridadeFinal =
        prioridadesPermitidas.includes(
          prioridade
        )
          ? prioridade
          : "Normal"

      const perfil =
        db.prepare(`
          SELECT *
          FROM policiais

          WHERE discord_id = ?
        `).get(
          req.session.user.id
        )

      const responsavelNome =
        perfil?.qra ||
        req.session.user.globalName ||
        req.session.user.username

      const caminhoFoto =
        req.file
          ? `/uploads/procurados/${req.file.filename}`
          : null

      const protocoloTemporario =
        `TEMP-PRC-${Date.now()}-${Math.round(
          Math.random() *
            1e9
        )}`

      const resultado =
        db.prepare(`
          INSERT INTO procurados (
            protocolo,

            registrado_por_id,
            registrado_por_nome,

            nome,
            rg,

            motivo,
            prioridade,

            observacoes,

            foto,

            status
          )

          VALUES (
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?
          )
        `).run(
          protocoloTemporario,

          req.session.user.id,

          responsavelNome,

          nome.trim(),

          rg?.trim() ||
            null,

          motivo.trim(),

          prioridadeFinal,

          observacoes?.trim() ||
            null,

          caminhoFoto,

          "Procurado"
        )

      const protocolo =
        gerarProtocoloProcurado(
          resultado
            .lastInsertRowid
        )

      db.prepare(`
        UPDATE procurados

        SET protocolo = ?

        WHERE id = ?
      `).run(
        protocolo,
        resultado
          .lastInsertRowid
      )

      const procurado =
        db.prepare(`
          SELECT *
          FROM procurados

          WHERE id = ?
        `).get(
          resultado
            .lastInsertRowid
        )

      registrarAtividade({
        tipo:
          "procurado",

        titulo:
          "Procurado registrado",

        descricao:
          `${responsavelNome} adicionou ${nome.trim()} à lista de procurados.`,

        usuarioId:
          req.session.user.id,

        usuarioNome:
          responsavelNome,
      })

      res
        .status(201)
        .json(
          procurado
        )

    } catch (error) {
      console.error(
        "Erro ao registrar procurado:",
        error
      )

      res
        .status(500)
        .json({
          message:
            "Não foi possível registrar o procurado.",
        })
    }
  }
)

/* =========================================================
   PROCURADOS - ALTERAR STATUS
========================================================= */

app.patch(
  "/api/procurados/:id/status",
  (req, res) => {
    if (
      !req.session.user
    ) {
      return res
        .status(401)
        .json({
          message:
            "Usuário não autenticado.",
        })
    }

    try {
      const id =
        Number(
          req.params.id
        )

      const {
        status,
      } = req.body

      if (
        !Number.isInteger(
          id
        )
      ) {
        return res
          .status(400)
          .json({
            message:
              "Registro inválido.",
          })
      }

      const statusPermitidos = [
        "Procurado",
        "Capturado",
        "Encerrado",
      ]

      if (
        !statusPermitidos.includes(
          status
        )
      ) {
        return res
          .status(400)
          .json({
            message:
              "Status inválido.",
          })
      }

      const procurado =
        db.prepare(`
          SELECT *
          FROM procurados

          WHERE id = ?
        `).get(
          id
        )

      if (
        !procurado
      ) {
        return res
          .status(404)
          .json({
            message:
              "Procurado não encontrado.",
          })
      }

      db.prepare(`
        UPDATE procurados

        SET
          status = ?,
          atualizado_em =
            CURRENT_TIMESTAMP

        WHERE id = ?
      `).run(
        status,
        id
      )

      const atualizado =
        db.prepare(`
          SELECT *
          FROM procurados

          WHERE id = ?
        `).get(
          id
        )

      registrarAtividade({
        tipo:
          "procurado_status",

        titulo:
          "Status de procurado atualizado",

        descricao:
          `${procurado.nome} agora está como ${status}.`,

        usuarioId:
          req.session.user.id,

        usuarioNome:
          req.session.user.globalName ||
          req.session.user.username,
      })

      res.json(
        atualizado
      )

    } catch (error) {
      console.error(
        "Erro ao alterar status do procurado:",
        error
      )

      res
        .status(500)
        .json({
          message:
            "Não foi possível atualizar o status.",
        })
    }
  }
)

/* =========================================================
   PROCURADOS - DETALHES
========================================================= */

app.get(
  "/api/procurados/:id",
  (req, res) => {
    if (
      !req.session.user
    ) {
      return res
        .status(401)
        .json({
          message:
            "Usuário não autenticado.",
        })
    }

    const id =
      Number(
        req.params.id
      )

    if (
      !Number.isInteger(
        id
      )
    ) {
      return res
        .status(400)
        .json({
          message:
            "Registro inválido.",
        })
    }

    const procurado =
      db.prepare(`
        SELECT *
        FROM procurados

        WHERE id = ?
      `).get(
        id
      )

    if (
      !procurado
    ) {
      return res
        .status(404)
        .json({
          message:
            "Procurado não encontrado.",
        })
    }

    res.json(
      procurado
    )
  }
)

/* =========================================================
   ERROS DE UPLOAD
========================================================= */

app.use(
  (
    error,
    req,
    res,
    next
  ) => {

    /* =====================================
       ERROS DO MULTER
    ===================================== */

    if (
      error instanceof
      multer.MulterError
    ) {

      if (
        error.code ===
        "LIMIT_FILE_SIZE"
      ) {
        return res
          .status(400)
          .json({
            message:
              "A imagem deve ter no máximo 5 MB.",
          })
      }

      if (
        error.code ===
        "LIMIT_UNEXPECTED_FILE"
      ) {
        return res
          .status(400)
          .json({
            message:
              "Arquivo enviado em um campo inválido.",
          })
      }

      return res
        .status(400)
        .json({
          message:
            "Erro ao enviar a imagem.",
        })
    }

    /* =====================================
       FORMATO INVÁLIDO
    ===================================== */

    if (
      error
        ?.message
        ?.includes(
          "Formato de imagem inválido"
        )
    ) {
      return res
        .status(400)
        .json({
          message:
            error.message,
        })
    }

    /* =====================================
       OUTROS ERROS
    ===================================== */

    next(
      error
    )
  }
)

/* =========================================================
   CENTRAL DE CONSULTA
========================================================= */

app.get(
  "/api/consulta",
  (req, res) => {
    if (!req.session.user) {
      return res.status(401).json({
        message:
          "Usuário não autenticado.",
      })
    }

    try {
      const termo =
        String(
          req.query.q || ""
        ).trim()

      if (!termo) {
        return res.status(400).json({
          message:
            "Informe um nome ou RG para consultar.",
        })
      }

      const termoLike =
        `%${termo}%`

      /* =====================================
         PROCURADOS
      ===================================== */

      const procurados =
        db.prepare(`
          SELECT *
          FROM procurados

          WHERE
            nome LIKE ?
            OR rg LIKE ?

          ORDER BY
            CASE
              WHEN status = 'Procurado'
              THEN 0
              ELSE 1
            END,

            id DESC
        `).all(
          termoLike,
          termoLike
        )

      /* =====================================
         APREENSÕES
      ===================================== */

      const apreensoes =
        db.prepare(`
          SELECT *
          FROM apreensoes

          WHERE
            suspeito_nome LIKE ?
            OR suspeito_rg LIKE ?

          ORDER BY
            id DESC
        `).all(
          termoLike,
          termoLike
        )

      /* =====================================
         RESUMO
      ===================================== */

      const procuradoAtivo =
        procurados.find(
          (item) =>
            item.status ===
            "Procurado"
        ) || null

      res.json({
        termo,

        encontrado:
          procurados.length > 0 ||
          apreensoes.length > 0,

        procurado:
          procuradoAtivo,

        procurados,

        apreensoes,

        resumo: {
          totalProcurados:
            procurados.length,

          procuradosAtivos:
            procurados.filter(
              (item) =>
                item.status ===
                "Procurado"
            ).length,

          totalApreensoes:
            apreensoes.length,
        },
      })

    } catch (error) {
      console.error(
        "Erro na central de consulta:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível realizar a consulta.",
      })
    }
  }
)

/* =========================================================
   EFETIVO - LISTAGEM PÚBLICA INTERNA
========================================================= */

app.get(
  "/api/efetivo",
  async (req, res) => {
    if (!req.session.user) {
      return res
        .status(401)
        .json({
          message:
            "Usuário não autenticado.",
        })
    }

    try {
      const policiais =
        db.prepare(`
          SELECT *
          FROM policiais

          ORDER BY
            CASE
              WHEN situacao = 'Ativo'
              THEN 0

              WHEN situacao = 'Ausente'
              THEN 1

              WHEN situacao = 'Afastado'
              THEN 2

              ELSE 3
            END,

            qra ASC
        `).all()

      const resultado =
        await Promise.all(
          policiais.map(
            async (policial) => {
              try {
                const usuario =
                  await montarPerfilDiscord(
                    policial.discord_id
                  )

                return {
                  ...policial,
                  usuario,
                }
              } catch (error) {
                console.error(
                  "Erro ao buscar membro do efetivo:",
                  policial.discord_id,
                  error
                )

                return {
                  ...policial,

                  usuario: {
                    discordId:
                      policial.discord_id,

                    nome:
                      policial.qra ||
                      "Policial",

                    username: "",

                    avatar: null,
                  },
                }
              }
            }
          )
        )

      res.json(resultado)

    } catch (error) {
      console.error(
        "Erro ao carregar efetivo:",
        error
      )

      res
        .status(500)
        .json({
          message:
            "Não foi possível carregar o efetivo.",
        })
    }
  }
)

/* =========================================================
   PUNIÇÕES - LISTAR
========================================================= */

app.get(
  "/api/punicoes",
  (req, res) => {
    if (!req.session.user) {
      return res
        .status(401)
        .json({
          message:
            "Usuário não autenticado.",
        })
    }

    try {
      const punicoes =
        db.prepare(`
          SELECT *
          FROM punicoes

          ORDER BY
            CASE
              WHEN status = 'Ativa'
              THEN 0
              ELSE 1
            END,

            id DESC
        `).all()

      res.json(
        punicoes
      )
    } catch (error) {
      console.error(
        "Erro ao carregar punições:",
        error
      )

      res
        .status(500)
        .json({
          message:
            "Não foi possível carregar as punições.",
        })
    }
  }
)

/* =========================================================
   PUNIÇÕES - MINHAS
========================================================= */

app.get(
  "/api/punicoes/minhas",
  (req, res) => {
    if (!req.session.user) {
      return res
        .status(401)
        .json({
          message:
            "Usuário não autenticado.",
        })
    }

    try {
      const punicoes =
        db.prepare(`
          SELECT *
          FROM punicoes

          WHERE policial_id = ?

          ORDER BY
            id DESC
        `).all(
          req.session.user.id
        )

      res.json(
        punicoes
      )
    } catch (error) {
      console.error(
        "Erro ao carregar punições:",
        error
      )

      res
        .status(500)
        .json({
          message:
            "Não foi possível carregar suas punições.",
        })
    }
  }
)

/* =========================================================
   ADMIN - REGISTRAR PUNIÇÃO
========================================================= */

app.post(
  "/api/admin/punicoes",
  exigirGestaoEfetivo,
  async (req, res) => {
    try {
      const {
        policial_id,
        tipo,
        motivo,
        inicio,
        fim,
        observacoes,
      } = req.body

      if (
        !policial_id?.trim()
      ) {
        return res
          .status(400)
          .json({
            message:
              "Selecione o policial.",
          })
      }

      if (
        !tipo?.trim()
      ) {
        return res
          .status(400)
          .json({
            message:
              "Informe o tipo da punição.",
          })
      }

      if (
        !motivo?.trim()
      ) {
        return res
          .status(400)
          .json({
            message:
              "Informe o motivo da punição.",
          })
      }

      const tiposPermitidos = [
        "Advertência",
        "Advertência Escrita",
        "Suspensão",
        "Rebaixamento Administrativo",
        "Exoneração",
      ]

      if (
        !tiposPermitidos.includes(
          tipo
        )
      ) {
        return res
          .status(400)
          .json({
            message:
              "Tipo de punição inválido.",
          })
      }

      const policial =
        db.prepare(`
          SELECT *
          FROM policiais

          WHERE discord_id = ?
        `).get(
          policial_id.trim()
        )

      if (!policial) {
        return res
          .status(404)
          .json({
            message:
              "Policial não encontrado no efetivo.",
          })
      }

      const membroResponsavel =
        await buscarMembroDiscord(
          req.session.user.id
        )

      const nomeResponsavel =
        membroResponsavel?.nick ||
        membroResponsavel
          ?.user
          ?.global_name ||
        membroResponsavel
          ?.user
          ?.username ||
        req.session.user.globalName ||
        req.session.user.username ||
        "Administrador"

      const protocoloTemporario =
        `TEMP-PUN-${Date.now()}-${Math.round(
          Math.random() *
            1e9
        )}`

      const resultado =
        db.prepare(`
          INSERT INTO punicoes (
            protocolo,

            policial_id,
            policial_qra,
            policial_rg,

            tipo,
            motivo,

            inicio,
            fim,

            observacoes,

            aplicado_por_id,
            aplicado_por_nome,

            status
          )

          VALUES (
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?
          )
        `).run(
          protocoloTemporario,

          policial.discord_id,
          policial.qra ||
            "QRA não definido",
          policial.rg ||
            null,

          tipo,
          motivo.trim(),

          inicio ||
            null,
          fim ||
            null,

          observacoes?.trim() ||
            null,

          req.session.user.id,
          nomeResponsavel,

          "Ativa"
        )

      const protocolo =
        gerarProtocoloPunicao(
          resultado
            .lastInsertRowid
        )

      db.prepare(`
        UPDATE punicoes

        SET protocolo = ?

        WHERE id = ?
      `).run(
        protocolo,
        resultado
          .lastInsertRowid
      )

      const novaPunicao =
        db.prepare(`
          SELECT *
          FROM punicoes

          WHERE id = ?
        `).get(
          resultado
            .lastInsertRowid
        )

      registrarAtividade({
        tipo:
          "punicao",

        titulo:
          "Punição registrada",

        descricao:
          `${nomeResponsavel} registrou ${tipo} para ${policial.qra || "um policial"}.`,

        usuarioId:
          req.session.user.id,

        usuarioNome:
          nomeResponsavel,
      })

      res
        .status(201)
        .json(
          novaPunicao
        )

    } catch (error) {
      console.error(
        "Erro ao registrar punição:",
        error
      )

      res
        .status(500)
        .json({
          message:
            "Não foi possível registrar a punição.",
        })
    }
  }
)

/* =========================================================
   ADMIN - ALTERAR STATUS DA PUNIÇÃO
========================================================= */

app.patch(
  "/api/admin/punicoes/:id/status",
  exigirGestaoEfetivo,
  (req, res) => {
    try {
      const id =
        Number(
          req.params.id
        )

      const {
        status,
      } = req.body

      if (
        !Number.isInteger(
          id
        )
      ) {
        return res
          .status(400)
          .json({
            message:
              "Punição inválida.",
          })
      }

      const statusPermitidos = [
        "Ativa",
        "Cumprida",
        "Cancelada",
      ]

      if (
        !statusPermitidos.includes(
          status
        )
      ) {
        return res
          .status(400)
          .json({
            message:
              "Status inválido.",
          })
      }

      const punicao =
        db.prepare(`
          SELECT *
          FROM punicoes

          WHERE id = ?
        `).get(
          id
        )

      if (!punicao) {
        return res
          .status(404)
          .json({
            message:
              "Punição não encontrada.",
          })
      }

      db.prepare(`
        UPDATE punicoes

        SET
          status = ?,

          atualizado_em =
            CURRENT_TIMESTAMP

        WHERE id = ?
      `).run(
        status,
        id
      )

      const atualizada =
        db.prepare(`
          SELECT *
          FROM punicoes

          WHERE id = ?
        `).get(
          id
        )

      registrarAtividade({
        tipo:
          "punicao_status",

        titulo:
          "Punição atualizada",

        descricao:
          `${punicao.protocolo} de ${punicao.policial_qra} foi marcada como ${status}.`,

        usuarioId:
          req.session.user.id,

        usuarioNome:
          req.session.user.globalName ||
          req.session.user.username,
      })

      res.json(
        atualizada
      )

    } catch (error) {
      console.error(
        "Erro ao atualizar punição:",
        error
      )

      res
        .status(500)
        .json({
          message:
            "Não foi possível atualizar a punição.",
        })
    }
  }
)

/* =========================================================
   CURSOS - LISTAR
========================================================= */

app.get(
  "/api/cursos",
  (req, res) => {
    if (!req.session.user) {
      return res.status(401).json({
        message:
          "Usuário não autenticado.",
      })
    }

    try {
      const cursos =
        db.prepare(`
          SELECT *
          FROM cursos

          ORDER BY
            CASE
              WHEN status = 'Disponível'
              THEN 0

              WHEN status = 'Em andamento'
              THEN 1

              ELSE 2
            END,

            id DESC
        `).all()

      res.json(cursos)

    } catch (error) {
      console.error(
        "Erro ao carregar cursos:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível carregar os cursos.",
      })
    }
  }
)

/* =========================================================
   CURSOS - MEUS
========================================================= */

app.get(
  "/api/cursos/meus",
  (req, res) => {
    if (!req.session.user) {
      return res.status(401).json({
        message:
          "Usuário não autenticado.",
      })
    }

    try {
      const cursos =
        db.prepare(`
          SELECT
            cp.*,

            c.codigo,
            c.nome,
            c.sigla,
            c.descricao,
            c.carga_horaria,
            c.status AS curso_status

          FROM cursos_policiais cp

          INNER JOIN cursos c
            ON c.id = cp.curso_id

          WHERE cp.policial_id = ?

          ORDER BY
            cp.id DESC
        `).all(
          req.session.user.id
        )

      res.json(cursos)

    } catch (error) {
      console.error(
        "Erro ao carregar cursos do policial:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível carregar seus cursos.",
      })
    }
  }
)

/* =========================================================
   ADMIN - CADASTRAR CURSO
========================================================= */

app.post(
  "/api/admin/cursos",
  exigirGestaoCursos,
  (req, res) => {
    try {
      const {
        nome,
        sigla,
        descricao,
        carga_horaria,
        status,
      } = req.body

      if (!nome?.trim()) {
        return res.status(400).json({
          message:
            "Informe o nome do curso.",
        })
      }

      const statusPermitidos = [
        "Disponível",
        "Em andamento",
        "Encerrado",
      ]

      const statusFinal =
        statusPermitidos.includes(
          status
        )
          ? status
          : "Disponível"

      const protocoloTemporario =
        `TEMP-CRS-${Date.now()}-${Math.round(
          Math.random() * 1e9
        )}`

      const responsavelNome =
        req.session.user.globalName ||
        req.session.user.username ||
        "Administrador"

      const resultado =
        db.prepare(`
          INSERT INTO cursos (
            codigo,
            nome,
            sigla,
            descricao,
            carga_horaria,
            responsavel_id,
            responsavel_nome,
            status
          )

          VALUES (
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?,
            ?
          )
        `).run(
          protocoloTemporario,
          nome.trim(),
          sigla?.trim() || null,
          descricao?.trim() || null,
          carga_horaria
            ? Number(carga_horaria)
            : null,
          req.session.user.id,
          responsavelNome,
          statusFinal
        )

      const codigo =
        gerarCodigoCurso(
          resultado.lastInsertRowid
        )

      db.prepare(`
        UPDATE cursos
        SET codigo = ?
        WHERE id = ?
      `).run(
        codigo,
        resultado.lastInsertRowid
      )

      const curso =
        db.prepare(`
          SELECT *
          FROM cursos
          WHERE id = ?
        `).get(
          resultado.lastInsertRowid
        )

      registrarAtividade({
        tipo:
          "curso",

        titulo:
          "Curso cadastrado",

        descricao:
          `${responsavelNome} cadastrou o curso ${nome.trim()}.`,

        usuarioId:
          req.session.user.id,

        usuarioNome:
          responsavelNome,
      })

      res.status(201).json(
        curso
      )

    } catch (error) {
      console.error(
        "Erro ao cadastrar curso:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível cadastrar o curso.",
      })
    }
  }
)

/* =========================================================
   ADMIN - VINCULAR POLICIAL AO CURSO
========================================================= */

app.post(
  "/api/admin/cursos/:id/policiais",
  exigirGestaoCursos,
  (req, res) => {
    try {
      const cursoId =
        Number(
          req.params.id
        )

      const {
        policial_id,
        situacao,
        observacoes,
      } = req.body

      if (
        !Number.isInteger(
          cursoId
        )
      ) {
        return res.status(400).json({
          message:
            "Curso inválido.",
        })
      }

      if (!policial_id?.trim()) {
        return res.status(400).json({
          message:
            "Selecione o policial.",
        })
      }

      const curso =
        db.prepare(`
          SELECT *
          FROM cursos
          WHERE id = ?
        `).get(
          cursoId
        )

      if (!curso) {
        return res.status(404).json({
          message:
            "Curso não encontrado.",
        })
      }

      const policial =
        db.prepare(`
          SELECT *
          FROM policiais
          WHERE discord_id = ?
        `).get(
          policial_id.trim()
        )

      if (!policial) {
        return res.status(404).json({
          message:
            "Policial não encontrado.",
        })
      }

      const situacoesPermitidas = [
        "Matriculado",
        "Concluído",
        "Reprovado",
      ]

      const situacaoFinal =
        situacoesPermitidas.includes(
          situacao
        )
          ? situacao
          : "Matriculado"

      const concluidoEm =
        situacaoFinal ===
        "Concluído"
          ? new Date().toISOString()
          : null

      db.prepare(`
        INSERT INTO cursos_policiais (
          curso_id,
          policial_id,
          policial_qra,
          policial_rg,
          situacao,
          observacoes,
          concluido_em
        )

        VALUES (
          ?,
          ?,
          ?,
          ?,
          ?,
          ?,
          ?
        )

        ON CONFLICT (
          curso_id,
          policial_id
        )

        DO UPDATE SET
          situacao =
            excluded.situacao,

          observacoes =
            excluded.observacoes,

          concluido_em =
            excluded.concluido_em,

          atualizado_em =
            CURRENT_TIMESTAMP
      `).run(
        cursoId,
        policial.discord_id,
        policial.qra || null,
        policial.rg || null,
        situacaoFinal,
        observacoes?.trim() || null,
        concluidoEm
      )

      const registro =
        db.prepare(`
          SELECT *
          FROM cursos_policiais

          WHERE
            curso_id = ?
            AND policial_id = ?
        `).get(
          cursoId,
          policial.discord_id
        )

      registrarAtividade({
        tipo:
          "curso_policial",

        titulo:
          "Curso atualizado",

        descricao:
          `${policial.qra || "Policial"} foi marcado como ${situacaoFinal} em ${curso.nome}.`,

        usuarioId:
          req.session.user.id,

        usuarioNome:
          req.session.user.globalName ||
          req.session.user.username,
      })

      res.json(registro)

    } catch (error) {
      console.error(
        "Erro ao vincular policial ao curso:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível atualizar o curso do policial.",
      })
    }
  }
)

/* =========================================================
   CURSOS - PARTICIPANTES
========================================================= */

app.get(
  "/api/cursos/:id/policiais",
  (req, res) => {
    if (!req.session.user) {
      return res.status(401).json({
        message:
          "Usuário não autenticado.",
      })
    }

    try {
      const cursoId =
        Number(
          req.params.id
        )

      if (
        !Number.isInteger(
          cursoId
        )
      ) {
        return res.status(400).json({
          message:
            "Curso inválido.",
        })
      }

      const participantes =
        db.prepare(`
          SELECT *
          FROM cursos_policiais

          WHERE curso_id = ?

          ORDER BY
            policial_qra ASC
        `).all(
          cursoId
        )

      res.json(
        participantes
      )

    } catch (error) {
      console.error(
        "Erro ao carregar participantes:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível carregar os participantes.",
      })
    }
  }
)

/* =========================================================
   ADMIN - LISTAR CURSOS
========================================================= */

app.get(
  "/api/admin/cursos",
  exigirGestaoCursos,
  (req, res) => {
    try {
      const cursos =
        db.prepare(`
          SELECT
            c.*,

            (
              SELECT COUNT(*)
              FROM cursos_policiais cp
              WHERE cp.curso_id = c.id
            ) AS participantes

          FROM cursos c

          ORDER BY
            CASE
              WHEN c.status = 'Disponível'
              THEN 0

              WHEN c.status = 'Em andamento'
              THEN 1

              ELSE 2
            END,

            c.id DESC
        `).all()

      res.json(
        cursos
      )

    } catch (error) {
      console.error(
        "Erro ao carregar gestão de cursos:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível carregar os cursos.",
      })
    }
  }
)

/* =========================================================
   ADMIN CURSOS - LISTAR EFETIVO
========================================================= */

app.get(
  "/api/admin/cursos/efetivo",
  exigirGestaoCursos,
  async (req, res) => {
    try {
      const policiais =
        db.prepare(`
          SELECT *
          FROM policiais

          ORDER BY
            CASE
              WHEN situacao = 'Ativo'
              THEN 0
              ELSE 1
            END,

            qra ASC
        `).all()

      const resultado =
        await Promise.all(
          policiais.map(
            async (policial) => {
              try {
                const usuario =
                  await montarPerfilDiscord(
                    policial.discord_id
                  )

                return {
                  ...policial,
                  usuario,
                }

              } catch (error) {
                return {
                  ...policial,

                  usuario: {
                    discordId:
                      policial.discord_id,

                    nome:
                      policial.qra ||
                      "Policial",

                    username: "",

                    avatar: null,
                  },
                }
              }
            }
          )
        )

      res.json(
        resultado
      )

    } catch (error) {
      console.error(
        "Erro ao carregar efetivo dos cursos:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível carregar o efetivo.",
      })
    }
  }
)

/* =========================================================
   ADMIN - EDITAR CURSO
========================================================= */

app.put(
  "/api/admin/cursos/:id",
  exigirGestaoCursos,
  (req, res) => {
    try {
      const id =
        Number(
          req.params.id
        )

      if (
        !Number.isInteger(
          id
        )
      ) {
        return res.status(400).json({
          message:
            "Curso inválido.",
        })
      }

      const {
        nome,
        sigla,
        descricao,
        carga_horaria,
        status,
      } = req.body

      if (!nome?.trim()) {
        return res.status(400).json({
          message:
            "Informe o nome do curso.",
        })
      }

      const statusPermitidos = [
        "Disponível",
        "Em andamento",
        "Encerrado",
      ]

      if (
        !statusPermitidos.includes(
          status
        )
      ) {
        return res.status(400).json({
          message:
            "Status inválido.",
        })
      }

      const curso =
        db.prepare(`
          SELECT *
          FROM cursos
          WHERE id = ?
        `).get(id)

      if (!curso) {
        return res.status(404).json({
          message:
            "Curso não encontrado.",
        })
      }

      db.prepare(`
        UPDATE cursos

        SET
          nome = ?,
          sigla = ?,
          descricao = ?,
          carga_horaria = ?,
          status = ?,
          atualizado_em = CURRENT_TIMESTAMP

        WHERE id = ?
      `).run(
        nome.trim(),

        sigla?.trim() ||
          null,

        descricao?.trim() ||
          null,

        carga_horaria
          ? Number(
              carga_horaria
            )
          : null,

        status,

        id
      )

      const atualizado =
        db.prepare(`
          SELECT *
          FROM cursos
          WHERE id = ?
        `).get(id)

      registrarAtividade({
        tipo:
          "curso_atualizado",

        titulo:
          "Curso atualizado",

        descricao:
          `${atualizado.nome} teve seus dados atualizados.`,

        usuarioId:
          req.session.user.id,

        usuarioNome:
          req.session.user.globalName ||
          req.session.user.username,
      })

      res.json(
        atualizado
      )

    } catch (error) {
      console.error(
        "Erro ao editar curso:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível atualizar o curso.",
      })
    }
  }
)

/* =========================================================
   ADMIN - EXCLUIR CURSO
========================================================= */

app.delete(
  "/api/admin/cursos/:id",
  exigirGestaoCursos,
  (req, res) => {
    try {
      const id =
        Number(
          req.params.id
        )

      if (
        !Number.isInteger(
          id
        )
      ) {
        return res.status(400).json({
          message:
            "Curso inválido.",
        })
      }

      const curso =
        db.prepare(`
          SELECT *
          FROM cursos
          WHERE id = ?
        `).get(id)

      if (!curso) {
        return res.status(404).json({
          message:
            "Curso não encontrado.",
        })
      }

      const remover =
        db.transaction(() => {

          db.prepare(`
            DELETE FROM cursos_policiais
            WHERE curso_id = ?
          `).run(id)

          db.prepare(`
            DELETE FROM cursos
            WHERE id = ?
          `).run(id)

        })

      remover()

      registrarAtividade({
        tipo:
          "curso_excluido",

        titulo:
          "Curso excluído",

        descricao:
          `${curso.nome} foi removido do sistema.`,

        usuarioId:
          req.session.user.id,

        usuarioNome:
          req.session.user.globalName ||
          req.session.user.username,
      })

      res.json({
        message:
          "Curso excluído com sucesso.",
      })

    } catch (error) {
      console.error(
        "Erro ao excluir curso:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível excluir o curso.",
      })
    }
  }
)

/* =========================================================
   ADMIN - EDITAR PARTICIPANTE DO CURSO
========================================================= */

app.patch(
  "/api/admin/cursos/:cursoId/policiais/:policialId",
  exigirGestaoCursos,
  (req, res) => {
    try {
      const cursoId =
        Number(
          req.params.cursoId
        )

      const policialId =
        String(
          req.params.policialId ||
          ""
        ).trim()

      const {
        situacao,
        observacoes,
      } = req.body

      if (
        !Number.isInteger(
          cursoId
        ) ||
        !policialId
      ) {
        return res.status(400).json({
          message:
            "Participante inválido.",
        })
      }

      const situacoesPermitidas = [
        "Matriculado",
        "Concluído",
        "Reprovado",
      ]

      if (
        !situacoesPermitidas.includes(
          situacao
        )
      ) {
        return res.status(400).json({
          message:
            "Situação inválida.",
        })
      }

      const registro =
        db.prepare(`
          SELECT *
          FROM cursos_policiais

          WHERE
            curso_id = ?
            AND policial_id = ?
        `).get(
          cursoId,
          policialId
        )

      if (!registro) {
        return res.status(404).json({
          message:
            "Participante não encontrado.",
        })
      }

      const concluidoEm =
        situacao ===
        "Concluído"
          ? (
              registro.concluido_em ||
              new Date().toISOString()
            )
          : null

      db.prepare(`
        UPDATE cursos_policiais

        SET
          situacao = ?,
          observacoes = ?,
          concluido_em = ?,
          atualizado_em = CURRENT_TIMESTAMP

        WHERE
          curso_id = ?
          AND policial_id = ?
      `).run(
        situacao,

        observacoes?.trim() ||
          null,

        concluidoEm,

        cursoId,
        policialId
      )

      const atualizado =
        db.prepare(`
          SELECT *
          FROM cursos_policiais

          WHERE
            curso_id = ?
            AND policial_id = ?
        `).get(
          cursoId,
          policialId
        )

      registrarAtividade({
        tipo:
          "curso_participante",

        titulo:
          "Participante atualizado",

        descricao:
          `${atualizado.policial_qra || "Policial"} foi marcado como ${situacao}.`,

        usuarioId:
          req.session.user.id,

        usuarioNome:
          req.session.user.globalName ||
          req.session.user.username,
      })

      res.json(
        atualizado
      )

    } catch (error) {
      console.error(
        "Erro ao atualizar participante:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível atualizar o participante.",
      })
    }
  }
)

/* =========================================================
   ADMIN - REMOVER PARTICIPANTE
========================================================= */

app.delete(
  "/api/admin/cursos/:cursoId/policiais/:policialId",
  exigirGestaoCursos,
  (req, res) => {
    try {
      const cursoId =
        Number(
          req.params.cursoId
        )

      const policialId =
        String(
          req.params.policialId ||
          ""
        ).trim()

      if (
        !Number.isInteger(
          cursoId
        ) ||
        !policialId
      ) {
        return res.status(400).json({
          message:
            "Participante inválido.",
        })
      }

      const participante =
        db.prepare(`
          SELECT *
          FROM cursos_policiais

          WHERE
            curso_id = ?
            AND policial_id = ?
        `).get(
          cursoId,
          policialId
        )

      if (!participante) {
        return res.status(404).json({
          message:
            "Participante não encontrado.",
        })
      }

      db.prepare(`
        DELETE FROM cursos_policiais

        WHERE
          curso_id = ?
          AND policial_id = ?
      `).run(
        cursoId,
        policialId
      )

      registrarAtividade({
        tipo:
          "curso_participante_removido",

        titulo:
          "Participante removido",

        descricao:
          `${participante.policial_qra || "Policial"} foi removido de um curso.`,

        usuarioId:
          req.session.user.id,

        usuarioNome:
          req.session.user.globalName ||
          req.session.user.username,
      })

      res.json({
        message:
          "Participante removido com sucesso.",
      })

    } catch (error) {
      console.error(
        "Erro ao remover participante:",
        error
      )

      res.status(500).json({
        message:
          "Não foi possível remover o participante.",
      })
    }
  }
)

/* =========================================================
   ADMIN - EXCLUIR EDITAL
========================================================= */

app.delete(
  "/api/admin/editais/:id",
  exigirGestaoEditais,
  (req, res) => {
    try {
      const id =
        Number(
          req.params.id
        )

      if (
        !Number.isInteger(
          id
        )
      ) {
        return res
          .status(400)
          .json({
            message:
              "Edital inválido.",
          })
      }


      const edital =
        db.prepare(`
          SELECT *
          FROM editais
          WHERE id = ?
        `).get(
          id
        )


      if (
        !edital
      ) {
        return res
          .status(404)
          .json({
            message:
              "Edital não encontrado.",
          })
      }


      const excluir =
        db.transaction(
          () => {

            db.prepare(`
              DELETE FROM edital_inscricoes
              WHERE edital_id = ?
            `).run(
              id
            )


            db.prepare(`
              DELETE FROM editais
              WHERE id = ?
            `).run(
              id
            )

          }
        )


      excluir()


      registrarAtividade({
        tipo:
          "edital_excluido",

        titulo:
          "Edital excluído",

        descricao:
          `${edital.codigo} — ${edital.titulo} foi removido do sistema.`,

        usuarioId:
          req.session.user.id,

        usuarioNome:
          req.session.user.globalName ||
          req.session.user.username,
      })


      return res.json({
        message:
          "Edital excluído com sucesso.",
      })


    } catch (error) {

      console.error(
        "Erro ao excluir edital:",
        error
      )


      return res
        .status(500)
        .json({
          message:
            "Não foi possível excluir o edital.",
        })

    }
  }
)

/* =========================================================
   INICIAR SERVIDOR
========================================================= */

app.listen(
  PORT,
  "0.0.0.0",
  () => {
    console.log(
      `Backend rodando na porta ${PORT}`
    )
  }
)