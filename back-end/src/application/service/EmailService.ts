export interface EmailService {
    forgetPassword(params: {email: string, token: string}): Promise<void>;
}