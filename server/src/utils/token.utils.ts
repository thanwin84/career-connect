import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import { appConfig } from '../config/appConfig';

interface JWTPayload extends JwtPayload {
  userId: string;
  role: string;
}

export const generateToken = (
  userId: string,
  role: string | string[]
): string => {
  return jwt.sign(
    {
      userId,
      role,
    },
    appConfig.JWT_SECRET as string,
    {
      expiresIn: appConfig.JWT_EXPIRES_IN as SignOptions['expiresIn'],
    }
  );
};

export const verifyJWT = (token: string): JWTPayload | null => {
  try {
    const decoded = jwt.verify(
      token,
      appConfig.JWT_SECRET as string
    ) as JWTPayload;
    return decoded;
  } catch {
    return null;
  }
};
