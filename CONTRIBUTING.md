# Contributing to CloudForge

Thank you for your interest in contributing! This document provides guidelines and information about contributing to this project.

## Getting Started

1. Fork the repository
2. Clone your fork
3. Create a feature branch
4. Make your changes
5. Submit a pull request

## Development Setup

### Prerequisites
- Node.js 22+
- Docker & Docker Compose
- Git

### Local Development
```bash
# Clone the repo
git clone https://github.com/your-username/cloudforge.git
cd cloudforge

# Start services
docker-compose up --build

# Run tests
npm test
```

## Code Style

- Use ESLint and Prettier
- Follow existing code patterns
- Write meaningful commit messages
- Add tests for new features

## Pull Request Process

1. Update documentation if needed
2. Add tests for new functionality
3. Ensure all tests pass
4. Request review from maintainers
5. Address feedback promptly

## Commit Messages

Use conventional commits:
- `feat:` new feature
- `fix:` bug fix
- `docs:` documentation
- `style:` formatting
- `refactor:` code restructuring
- `test:` adding tests
- `chore:` maintenance

## Reporting Issues

- Use GitHub Issues
- Include reproduction steps
- Include environment details
- Be specific about expected behavior

## Code of Conduct

- Be respectful
- Welcome newcomers
- Focus on constructive feedback
- Maintain professionalism

## Questions?

Open an issue or reach out to maintainers.
