const jwt = require('jsonwebtoken');
const generateToken = require('../src/utils/generateToken');
const roleMiddleware = require('../src/middleware/roleMiddleware');

describe('Unit tests', () => {
  test('generateToken should create a valid JWT', () => {
    process.env.JWT_SECRET = 'testsecret';
    const user = { id: 1, email: 'unit@example.com', role: 'user' };

    const token = generateToken(user);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    expect(decoded.id).toBe(user.id);
    expect(decoded.email).toBe(user.email);
    expect(decoded.role).toBe(user.role);
  });

  test('roleMiddleware should allow users with correct role', () => {
    const middleware = roleMiddleware(['admin']);
    const req = { user: { role: 'admin' } };
    const res = {};
    const next = jest.fn();

    middleware(req, res, next);

    expect(next).toHaveBeenCalled();
  });

  test('roleMiddleware should block users with incorrect role', () => {
    const middleware = roleMiddleware(['admin']);
    const req = { user: { role: 'user' } };
    const status = jest.fn().mockReturnThis();
    const json = jest.fn();
    const res = { status, json };
    const next = jest.fn();

    middleware(req, res, next);

    expect(status).toHaveBeenCalledWith(403);
    expect(json).toHaveBeenCalledWith({ message: 'Forbidden: insufficient permissions' });
    expect(next).not.toHaveBeenCalled();
  });
});

