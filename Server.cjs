const express = require('express');
const { randomUUID } = require('crypto');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// In-memory storage for taxados
let taxados = [];

// Validation functions
function isValidCaso(caso) {
  return caso === 'análise' || caso === 'confirmado';
}

function validateTaxado(data, isUpdate = false) {
  const errors = [];
  
  if (!isUpdate || data.nome !== undefined) {
    if (!data.nome || typeof data.nome !== 'string' || data.nome.trim() === '') {
      errors.push('Nome é obrigatório');
    }
  }
  
  if (!isUpdate || data.foto !== undefined) {
    if (!data.foto || typeof data.foto !== 'string') {
      errors.push('Foto (URL) é obrigatória');
    } else {
      try {
        new URL(data.foto);
      } catch {
        errors.push('Foto deve ser uma URL válida');
      }
    }
  }
  
  if (!isUpdate || data.caso !== undefined) {
    if (!data.caso || !isValidCaso(data.caso)) {
      errors.push('Caso deve ser "análise" ou "confirmado"');
    }
  }
  
  if (!isUpdate || data.descricao !== undefined) {
    if (!data.descricao || typeof data.descricao !== 'string' || data.descricao.trim() === '') {
      errors.push('Descrição é obrigatória');
    }
  }
  
  if (!isUpdate || data.provas !== undefined) {
    if (!data.provas || !Array.isArray(data.provas) || data.provas.length === 0) {
      errors.push('Pelo menos uma prova é obrigatória');
    } else {
      data.provas.forEach((prova, index) => {
        if (typeof prova !== 'string') {
          errors.push(`Prova ${index + 1} deve ser uma string`);
        } else {
          try {
            new URL(prova);
          } catch {
            errors.push(`Prova ${index + 1} deve ser uma URL válida`);
          }
        }
      });
    }
  }
  
  return errors;
}

// API Routes

// POST /api/taxados - Criar novo taxado
app.post('/api/taxados', (req, res) => {
  const errors = validateTaxado(req.body);
  
  if (errors.length > 0) {
    return res.status(400).json({ 
      message: 'Dados inválidos', 
      errors 
    });
  }
  
  const taxado = {
    id: randomUUID(),
    nome: req.body.nome.trim(),
    foto: req.body.foto,
    caso: req.body.caso,
    descricao: req.body.descricao.trim(),
    provas: req.body.provas,
    createdAt: new Date().toISOString()
  };
  
  taxados.push(taxado);
  
  res.status(201).json({
    message: 'Taxado criado com sucesso',
    data: taxado
  });
});

// GET /api/taxados - Listar todos os taxados
app.get('/api/taxados', (req, res) => {
  res.json({
    message: 'Taxados listados com sucesso',
    data: taxados
  });
});

// PUT /api/taxados/:id - Atualizar taxado por ID
app.put('/api/taxados/:id', (req, res) => {
  const { id } = req.params;
  const taxadoIndex = taxados.findIndex(t => t.id === id);
  
  if (taxadoIndex === -1) {
    return res.status(404).json({ 
      message: 'Taxado não encontrado' 
    });
  }
  
  const errors = validateTaxado(req.body, true);
  
  if (errors.length > 0) {
    return res.status(400).json({ 
      message: 'Dados inválidos', 
      errors 
    });
  }
  
  // Update only provided fields
  const updatedTaxado = { ...taxados[taxadoIndex] };
  
  if (req.body.nome !== undefined) {
    updatedTaxado.nome = req.body.nome.trim();
  }
  if (req.body.foto !== undefined) {
    updatedTaxado.foto = req.body.foto;
  }
  if (req.body.caso !== undefined) {
    updatedTaxado.caso = req.body.caso;
  }
  if (req.body.descricao !== undefined) {
    updatedTaxado.descricao = req.body.descricao.trim();
  }
  if (req.body.provas !== undefined) {
    updatedTaxado.provas = req.body.provas;
  }
  
  updatedTaxado.updatedAt = new Date().toISOString();
  taxados[taxadoIndex] = updatedTaxado;
  
  res.json({
    message: 'Taxado atualizado com sucesso',
    data: updatedTaxado
  });
});

// DELETE /api/taxados/:id - Remover taxado por ID
app.delete('/api/taxados/:id', (req, res) => {
  const { id } = req.params;
  const taxadoIndex = taxados.findIndex(t => t.id === id);
  
  if (taxadoIndex === -1) {
    return res.status(404).json({ 
      message: 'Taxado não encontrado' 
    });
  }
  
  const deletedTaxado = taxados.splice(taxadoIndex, 1)[0];
  
  res.json({
    message: 'Taxado removido com sucesso',
    data: deletedTaxado
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(500).json({ 
    message: 'Erro interno do servidor' 
  });
});

// Handle 404 for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ 
    message: 'Endpoint não encontrado' 
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor rodando na porta ${PORT}`);
  console.log('Endpoints disponíveis:');
  console.log('POST /api/taxados - Criar taxado');
  console.log('GET /api/taxados - Listar taxados');
  console.log('PUT /api/taxados/:id - Atualizar taxado');
  console.log('DELETE /api/taxados/:id - Remover taxado');
});
