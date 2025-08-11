# Overview

This is a simple REST API called "Sistema de Gestão de Taxados" (Taxed Management System) built with Node.js/Express in plain JavaScript. The application manages cases of "taxados" (taxed individuals) with full CRUD functionality. Each record includes personal information, case status ("análise" or "confirmado"), descriptions, and evidence photos stored as URL arrays. The API provides complete validation and uses in-memory storage for development.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## API Architecture
The application is a simple REST API built with Node.js/Express using plain JavaScript:

- **Language**: Pure JavaScript (CommonJS) without TypeScript or JSX
- **Framework**: Express.js for REST API endpoints
- **File Structure**: Single `server.cjs` file in the root directory
- **API Design**: RESTful endpoints following standard HTTP conventions (GET, POST, PUT, DELETE)
- **Data Validation**: Built-in validation functions for required fields and data types
- **Error Handling**: Centralized error handling middleware with structured JSON responses
- **Storage**: In-memory array storage for development (data resets on restart)

## API Endpoints
The system provides complete CRUD operations:

- **POST /api/taxados** - Create new taxado (requires all fields)
- **GET /api/taxados** - List all taxados 
- **PUT /api/taxados/:id** - Update taxado by ID (partial updates allowed)
- **DELETE /api/taxados/:id** - Remove taxado by ID

## Data Model
Each taxado record contains:
- **id**: Auto-generated UUID
- **nome**: String (required) - Person's name
- **foto**: String (required) - Photo URL
- **caso**: Enum (required) - Either "análise" or "confirmado"
- **descricao**: String (required) - Case description
- **provas**: Array of strings (required) - Evidence photo URLs
- **createdAt**: ISO timestamp - Creation date
- **updatedAt**: ISO timestamp - Last modification date

## Data Validation
Comprehensive validation includes:
- Required field checks for all fields
- URL validation for foto and provas fields
- Enum validation for caso field (only "análise" or "confirmado" allowed)
- Array validation ensuring at least one prova is provided
- String trimming and empty string checks

# External Dependencies

## Core Dependencies
- **Node.js Runtime**: Node.js 20+ for server execution
- **Express.js**: Web application framework for REST API
- **Crypto Module**: Built-in Node.js module for UUID generation

## Development Environment
- **Replit Platform**: Cloud-based development environment
- **Port Configuration**: Server runs on port 5000 (configurable via PORT env var)
- **Startup**: Workflow configured to run `node server.cjs` via `tsx server/index.ts` wrapper

## No External Database Required
- **Storage**: In-memory JavaScript array (data resets on restart)
- **No ORM**: Direct JavaScript object manipulation
- **No Migration Tools**: Schema defined in code validation functions