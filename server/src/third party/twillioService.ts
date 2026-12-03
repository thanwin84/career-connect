import Client from 'twilio';
import { appConfig } from '../config/appConfig';

class TwillioService {
  private client: ReturnType<typeof Client> | null = null;

  private getClient() {
    if (!this.client) {
      const accountSid = appConfig.TWILIO_ACCOUNT_SID;
      const authToken = appConfig.TWILIO_AUTH_TOKEN;
      if (!accountSid || !accountSid.startsWith('AC') || !authToken) {
        throw new Error(
          'Twilio is not configured: valid TWILIO_ACCOUNT_SID (starting with AC) and TWILIO_AUTH_TOKEN are required'
        );
      }
      this.client = Client(accountSid, authToken);
    }
    return this.client;
  }

  private getServiceId() {
    if (!appConfig.TWILIO_MESSAGING_SERVICE_ID) {
      throw new Error(
        'Twilio is not configured: TWILIO_MESSAGING_SERVICE_ID is required'
      );
    }
    return appConfig.TWILIO_MESSAGING_SERVICE_ID;
  }

  async sendVerificationToken(phoneNumber: string, channel: string) {
    return await this.getClient().verify.v2
      .services(this.getServiceId())
      .verifications.create({ to: phoneNumber, channel: channel });
  }

  async verificationCheck(phoneNumber: string, code: string) {
    return await this.getClient().verify.v2
      .services(this.getServiceId())
      .verificationChecks.create({ to: phoneNumber, code });
  }
}
const twillioService = new TwillioService();
export default twillioService;
