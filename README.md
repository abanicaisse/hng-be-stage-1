# String Analyzer - HNG BACKENDG STAGE-1 TASK

A RESTful API service that analyzes strings and stores their computed properties including length, palindrome status, unique characters, word count, SHA-256 hash, and character frequency mapping.

## 🚀 Live Demo

**API Strings Endpoint URL:** https://hng-be-stage-1.up.railway.app/strings

**Root Endpoint:** https://hng-be-stage-1.up.railway.app/

## 📋 Features

- ✅ String analysis with multiple computed properties
- ✅ SHA-256 hashing for unique identification
- ✅ Palindrome detection (case-insensitive)
- ✅ Character frequency mapping
- ✅ Advanced filtering with query parameters
- ✅ Natural language query parsing
- ✅ PostgreSQL database with Prisma ORM
- ✅ Full CRUD operations
- ✅ TypeScript for type safety
- ✅ Comprehensive error handling

## 🛠️ Tech Stack

| Category       | Technology |
| -------------- | ---------- |
| **Language**   | TypeScript |
| **Runtime**    | Node.js    |
| **Framework**  | Express.js |
| **Database**   | PostgreSQL |
| **ORM**        | Prisma     |
| **Validation** | Zod        |
| **Deployment** | Railway    |

## 📦 Installation & Local Setup

### Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v14 or higher)
- npm or yarn
- Git

### Steps

1. **Clone the repository**

```bash
git clone https://github.com/abanicaisse/hng-be-stage-1.git
cd hng-be-stage-1
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

Create a `.env` file in the root directory:

```bash
# Database
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"

# Server
PORT=3000
NODE_ENV=development
```

**Note:** Replace the `DATABASE_URL` with your actual PostgreSQL connection string.

4. **Set up the database**

```bash
# Generate Prisma Client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# (Optional) Open Prisma Studio to view your database
npx prisma studio
```

5. **Run the development server**

```bash
npm run dev
```

The server will start on `http://localhost:3000`

6. **Test the API**

```bash
# Health check
curl http://localhost:3000/

# Create a string
curl -X POST http://localhost:3000/strings \
  -H "Content-Type: application/json" \
  -d '{"value": "racecar"}'
```

## 🏗️ Build & Production

### Build for production

```bash
npm run build
```

This compiles TypeScript to JavaScript in the `dist/` directory and generates Prisma Client.

### Run production build

```bash
npm start
```

## 📂 Project Structure

```
backend-stage1-string-analyzer/
├── src/
│   ├── index.ts                    # Main application entry point
│   ├── routes/
│   │   └── strings.routes.ts       # String API routes
│   ├── services/
│   │   ├── string-analyzer.service.ts    # String analysis logic
│   │   └── natural-language.service.ts   # NL query parser
│   ├── utils/
│   │   └── validators.ts           # Request validation schemas
│   ├── types/
│   │   └── index.ts                # TypeScript type definitions
│   └── middleware/
│       └── error-handler.ts        # Global error handler
├── prisma/
│   └── schema.prisma               # Database schema
├── dist/                           # Compiled JavaScript (after build)
├── node_modules/                   # Dependencies
├── .env                            # Environment variables (not in git)
├── .gitignore                      # Git ignore rules
├── tsconfig.json                   # TypeScript configuration
├── package.json                    # Project metadata and scripts
└── README.md                       # This file
```

## 📡 API Documentation

### Base URL

```
http://localhost:3000
```

---

### 1. Create/Analyze String

**Endpoint:** `POST /strings`

**Request Body:**

```json
{
  "value": "string to analyze"
}
```

**Success Response (201 Created):**

```json
{
  "id": "sha256_hash_value",
  "value": "string to analyze",
  "properties": {
    "length": 17,
    "is_palindrome": false,
    "unique_characters": 12,
    "word_count": 3,
    "sha256_hash": "abc123...",
    "character_frequency_map": {
      "s": 2,
      "t": 3,
      "r": 2
    }
  },
  "created_at": "2025-10-22T10:00:00.000Z"
}
```

**Error Responses:**

- `400 Bad Request` - Invalid request body or missing "value" field
- `409 Conflict` - String already exists in the system
- `422 Unprocessable Entity` - Invalid data type for "value" (must be string)

**Example:**

```bash
curl -X POST http://localhost:3000/strings \
  -H "Content-Type: application/json" \
  -d '{"value": "racecar"}'
```

---

### 2. Get Specific String

**Endpoint:** `GET /strings/{string_value}`

**Success Response (200 OK):**

```json
{
  "id": "sha256_hash_value",
  "value": "requested string",
  "properties": {
    "length": 16,
    "is_palindrome": false,
    "unique_characters": 11,
    "word_count": 2,
    "sha256_hash": "def456...",
    "character_frequency_map": {
      "r": 3,
      "e": 3
    }
  },
  "created_at": "2025-10-22T10:00:00.000Z"
}
```

**Error Responses:**

- `404 Not Found` - String does not exist in the system

**Example:**

```bash
curl http://localhost:3000/strings/racecar
```

---

### 3. Get All Strings with Filtering

**Endpoint:** `GET /strings`

**Query Parameters:**

| Parameter            | Type    | Description                    | Example           |
| -------------------- | ------- | ------------------------------ | ----------------- |
| `is_palindrome`      | boolean | Filter palindromes             | `true` or `false` |
| `min_length`         | integer | Minimum string length          | `5`               |
| `max_length`         | integer | Maximum string length          | `20`              |
| `word_count`         | integer | Exact word count               | `2`               |
| `contains_character` | string  | Single character to search for | `a`               |

**Success Response (200 OK):**

```json
{
  "data": [
    {
      "id": "hash1",
      "value": "string1",
      "properties": {},
      "created_at": "2025-10-22T10:00:00.000Z"
    }
  ],
  "count": 15,
  "filters_applied": {
    "is_palindrome": true,
    "min_length": 5,
    "max_length": 20,
    "word_count": 2,
    "contains_character": "a"
  }
}
```

**Error Responses:**

- `400 Bad Request` - Invalid query parameter values or types

**Examples:**

```bash
# Get all palindromes
curl "http://localhost:3000/strings?is_palindrome=true"

# Get strings with 2 words
curl "http://localhost:3000/strings?word_count=2"

# Get strings between 5 and 20 characters
curl "http://localhost:3000/strings?min_length=5&max_length=20"

# Get strings containing 'a'
curl "http://localhost:3000/strings?contains_character=a"

# Combine filters
curl "http://localhost:3000/strings?is_palindrome=true&word_count=1"
```

---

### 4. Natural Language Filtering

**Endpoint:** `GET /strings/filter-by-natural-language`

**Query Parameters:**

| Parameter | Type   | Description            | Required |
| --------- | ------ | ---------------------- | -------- |
| `query`   | string | Natural language query | Yes      |

**Success Response (200 OK):**

```json
{
  "data": [
    {
      "id": "hash1",
      "value": "mom",
      "properties": {},
      "created_at": "2025-10-22T10:00:00.000Z"
    }
  ],
  "count": 3,
  "interpreted_query": {
    "original": "all single word palindromic strings",
    "parsed_filters": {
      "word_count": 1,
      "is_palindrome": true
    }
  }
}
```

**Supported Query Patterns:**

| Natural Language                                   | Parsed Filters                               |
| -------------------------------------------------- | -------------------------------------------- |
| "all single word palindromic strings"              | `word_count=1`, `is_palindrome=true`         |
| "strings longer than 10 characters"                | `min_length=11`                              |
| "strings containing the letter z"                  | `contains_character=z`                       |
| "palindromic strings that contain the first vowel" | `is_palindrome=true`, `contains_character=a` |
| "two word strings"                                 | `word_count=2`                               |
| "strings shorter than 5 characters"                | `max_length=4`                               |

**Error Responses:**

- `400 Bad Request` - Unable to parse natural language query
- `422 Unprocessable Entity` - Query parsed but resulted in conflicting filters

**Examples:**

```bash
# Single word palindromes
curl "http://localhost:3000/strings/filter-by-natural-language?query=all%20single%20word%20palindromic%20strings"

# Strings longer than 10 characters
curl "http://localhost:3000/strings/filter-by-natural-language?query=strings%20longer%20than%2010%20characters"

# Strings containing 'z'
curl "http://localhost:3000/strings/filter-by-natural-language?query=strings%20containing%20the%20letter%20z"
```

---

### 5. Delete String

**Endpoint:** `DELETE /strings/{string_value}`

**Success Response (204 No Content):**
Empty response body

**Error Responses:**

- `404 Not Found` - String does not exist in the system

**Example:**

```bash
curl -X DELETE http://localhost:3000/strings/racecar
```

---

## 🧪 Testing

### Manual Testing with cURL

```bash
# 1. Create test strings
curl -X POST http://localhost:3000/strings \
  -H "Content-Type: application/json" \
  -d '{"value": "racecar"}'

curl -X POST http://localhost:3000/strings \
  -H "Content-Type: application/json" \
  -d '{"value": "hello world"}'

curl -X POST http://localhost:3000/strings \
  -H "Content-Type: application/json" \
  -d '{"value": "A man a plan a canal Panama"}'

# 2. Get all strings
curl http://localhost:3000/strings

# 3. Get specific string
curl http://localhost:3000/strings/racecar

# 4. Filter palindromes
curl "http://localhost:3000/strings?is_palindrome=true"

# 5. Natural language query
curl "http://localhost:3000/strings/filter-by-natural-language?query=all%20single%20word%20palindromic%20strings"

# 6. Delete a string
curl -X DELETE http://localhost:3000/strings/racecar

# 7. Try to get deleted string (should return 404)
curl http://localhost:3000/strings/racecar

# 8. Try to create duplicate (should return 409)
curl -X POST http://localhost:3000/strings \
  -H "Content-Type: application/json" \
  -d '{"value": "hello world"}'
```

### Testing with Postman

1. Import the following collection or create requests manually
2. Set base URL as variable: `{{base_url}}` = `http://localhost:3000`
3. Test all endpoints with various inputs
4. Verify response codes and body structure

## 🔧 Environment Variables

| Variable       | Description                          | Required | Default     |
| -------------- | ------------------------------------ | -------- | ----------- |
| `DATABASE_URL` | PostgreSQL connection string         | Yes      | -           |
| `PORT`         | Server port                          | No       | 3000        |
| `NODE_ENV`     | Environment (development/production) | No       | development |

## 📝 Available Scripts

| Script                    | Description                                   |
| ------------------------- | --------------------------------------------- |
| `npm run dev`             | Start development server with hot reload      |
| `npm run build`           | Compile TypeScript and generate Prisma Client |
| `npm start`               | Run production server                         |
| `npm run lint`            | Check code for linting errors                 |
| `npm run lint:fix`        | Auto-fix linting errors                       |
| `npm run format`          | Format code with Prettier                     |
| `npm run prisma:generate` | Generate Prisma Client                        |
| `npm run prisma:migrate`  | Run database migrations                       |
| `npm run prisma:studio`   | Open Prisma Studio (database GUI)             |

## 🚀 Deployment

### Railway Deployment

1. **Prerequisites:**
   - GitHub repository
   - Railway account

2. **Steps:**

```bash
# Push code to GitHub
git add .
git commit -m "Commit message"
git push origin main
```

3. **In Railway Dashboard:**
   - Create new project
   - Add PostgreSQL database
   - Deploy from GitHub repository
   - Railway will automatically detect Node.js and run build

4. **Environment Variables:**
   - `DATABASE_URL` is automatically set by Railway when you add PostgreSQL
   - Set `NODE_ENV=production`

5. **Run Migrations:**

```bash
# Using Railway CLI
railway link
railway run npx prisma migrate deploy
```

6. **Generate Domain:**
   - Settings → Generate Domain
   - Your API will be available at: `https://your-app.up.railway.app`

## 🐛 Troubleshooting

### Database Connection Issues

**Problem:** `Can't reach database server`

**Solution:**

```bash
# Verify DATABASE_URL is correct
echo $DATABASE_URL

# Test database connection
npx prisma db pull
```

### Migration Errors

**Problem:** `Migration failed`

**Solution:**

```bash
# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Or push schema without migration
npx prisma db push
```

### Port Already in Use

**Problem:** `Port 3000 is already in use`

**Solution:**

```bash
# Find and kill process using port 3000
lsof -i :3000
kill -9

# Or use different port
PORT=3001 npm run dev
```

### TypeScript Compilation Errors

**Problem:** Build fails with TypeScript errors

**Solution:**

```bash
# Clean build
rm -rf dist/
npm run build

# Check for type errors
npx tsc --noEmit
```

## 📚 Dependencies

### Production Dependencies

```json
{
  "express": "^4.18.2",
  "cors": "^2.8.5",
  "dotenv": "^16.3.1",
  "zod": "^3.22.4",
  "@prisma/client": "^5.7.0"
}
```

### Development Dependencies

```json
{
  "typescript": "^5.3.3",
  "@types/express": "^4.17.21",
  "@types/node": "^20.10.5",
  "@types/cors": "^2.8.17",
  "ts-node": "^10.9.2",
  "nodemon": "^3.0.2",
  "prisma": "^5.7.0",
  "eslint": "^8.56.0",
  "@typescript-eslint/parser": "^6.15.0",
  "@typescript-eslint/eslint-plugin": "^6.15.0",
  "prettier": "^3.1.1"
}
```

## 🔐 Security Considerations

- Environment variables are used for sensitive data
- Input validation with Zod
- SQL injection prevention via Prisma ORM
- CORS enabled for cross-origin requests
- Proper error handling without exposing internal details

## 📄 API Response Codes

| Code | Meaning               | When It Occurs                           |
| ---- | --------------------- | ---------------------------------------- |
| 200  | OK                    | Successful GET request                   |
| 201  | Created               | String successfully created              |
| 204  | No Content            | String successfully deleted              |
| 400  | Bad Request           | Invalid request body or query parameters |
| 404  | Not Found             | String does not exist                    |
| 409  | Conflict              | String already exists                    |
| 422  | Unprocessable Entity  | Invalid data type or conflicting filters |
| 500  | Internal Server Error | Unexpected server error                  |

## 👨‍💻 Author

- GitHub: [@abanicaisse](https://github.com/abanicaisse)
- Email: abawandjovunicaise@gmail.com
- LinkedIn: [Aba Nicaisse](https://linkedin.com/in/abanicaisse)

## 📄 License

MIT License - feel free to use this project for learning purposes.
