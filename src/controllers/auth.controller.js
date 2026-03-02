const catchAsync = require('../utils/catchAsync');
const { success } = require('../utils/apiResponse');
const authService = require('../services/authService');

function setAuthCookies(res, accessToken, refreshToken) {
  const secure = process.env.NODE_ENV === 'production';
  res.cookie('accessToken', accessToken, { httpOnly: true, sameSite: 'strict', secure });
  res.cookie('refreshToken', refreshToken, { httpOnly: true, sameSite: 'strict', secure });
}

exports.register = catchAsync(async (req, res) => {
  const user = await authService.register(req.body, req);
  success(res, user, 'User registered', 201);
});

exports.login = catchAsync(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.login(req.body, req);
  setAuthCookies(res, accessToken, refreshToken);
  success(
    res,
    {
      user,
      accessToken,
      refreshToken
    },
    'Login successful'
  );
});

exports.refresh = catchAsync(async (req, res) => {
  const token = req.body.refreshToken || req.cookies.refreshToken;
  const { accessToken, refreshToken } = await authService.refresh(token);
  setAuthCookies(res, accessToken, refreshToken);
  success(res, { accessToken, refreshToken }, 'Token refreshed');
});

exports.logout = catchAsync(async (req, res) => {
  const token = req.body.refreshToken || req.cookies.refreshToken;
  await authService.logout(token, req);
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
  success(res, null, 'Logged out');
});

exports.requestPasswordReset = catchAsync(async (req, res) => {
  const result = await authService.requestPasswordReset(req.body.email, req);
  success(res, result, 'If the email exists, a reset token was generated');
});

exports.resetPassword = catchAsync(async (req, res) => {
  await authService.resetPassword(req.body, req);
  success(res, null, 'Password reset successful');
});
