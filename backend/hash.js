const bcrypt = require('bcryptjs');
const password = 'uXnN44GF-P';
bcrypt.hash(password, 10).then(hash => console.log(hash));