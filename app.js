const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static('images'));

const characters = require('./characters.json');

// GET-маршрут для получения всех персонажей или фильтрации по дому
app.get('/api/characters', (req, res) => {
  const { house, search } = req.query;

  let filteredCharacters = characters;

  if (house) {
    filteredCharacters = filteredCharacters.filter(char =>
      char.house.toLowerCase().includes(house.toLowerCase())
    );
  }

  if (search && search.trim() !== '') {
    const searchTerm = search.toLowerCase().trim();

    filteredCharacters = filteredCharacters.filter(char =>
      Object.values(char)
        .filter(value => typeof value === 'string')
        .some(value => value.toLowerCase().includes(searchTerm))
    );
  }

  res.json(filteredCharacters);
});

// GET-маршрут для получения персонажа по ID
app.get('/api/characters/:id', (req, res) => {
  const characterId = parseInt(req.params.id, 10);
  const character = characters.find(char => char.id === characterId);

  if (!character) {
    return res.status(404).json({ error: 'Персонаж не найден' });
  }

  res.json(character);
});

// POST-маршрут для создания нового персонажа
app.post('/api/characters', (req, res) => {
  const newCharacter = req.body;

  // Базовая валидация
  if (!newCharacter.name || !newCharacter.house) {
    return res.status(400).json({
      error: 'Поля "name" и "house" обязательны для заполнения'
    });
  }

  // Присваиваем ID (максимальный существующий + 1)
  const maxId = Math.max(...characters.map(char => char.id));
  newCharacter.id = maxId + 1;

  characters.push(newCharacter);
  res.status(201).json(newCharacter);
});

// PUT-маршрут для полного обновления персонажа
app.put('/api/characters/:id', (req, res) => {
  const characterId = parseInt(req.params.id, 10);
  const updateData = req.body;
  const characterIndex = characters.findIndex(char => char.id === characterId);

  if (characterIndex === -1) {
    return res.status(404).json({ error: 'Персонаж не найден' });
  }

  // Полная замена данных персонажа
  characters[characterIndex] = { ...updateData, id: characterId };
  res.json(characters[characterIndex]);
});

// PATCH-маршрут для частичного обновления персонажа
app.patch('/api/characters/:id', (req, res) => {
  const characterId = parseInt(req.params.id, 10);
  const updateData = req.body;
  const characterIndex = characters.findIndex(char => char.id === characterId);

  if (characterIndex === -1) {
    return res.status(404).json({ error: 'Персонаж не найден' });
  }

  // Частичное обновление — меняем только указанные поля
  characters[characterIndex] = {
    ...characters[characterIndex],
    ...updateData
  };

  res.json(characters[characterIndex]);
});

// DELETE-маршрут для удаления персонажа
app.delete('/api/characters/:id', (req, res) => {
  const characterId = parseInt(req.params.id, 10);
  const characterIndex = characters.findIndex(char => char.id === characterId);

  if (characterIndex === -1) {
    return res.status(404).json({ error: 'Персонаж не найден' });
  }

  const deletedCharacter = characters.splice(characterIndex, 1)[0];
  res.json({
    message: 'Персонаж успешно удалён',
    character: deletedCharacter
  });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
});
