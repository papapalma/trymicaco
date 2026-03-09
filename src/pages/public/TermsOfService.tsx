import React from 'react';
import { FileText, Scale, Shield, AlertCircle } from 'lucide-react';

export const TermsOfServicePage: React.FC = () => (
    <div className="py-20 bg-gray-50 min-h-screen">
        <div className="max-w-4xl mx-auto px-4">
            <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12">
                <div className="flex items-center gap-3 mb-6">
                    <Scale className="text-primary" size={32} />
                    <h1 className="text-4xl font-bold text-gray-800">Terms of Service</h1>
                </div>
                
                <p className="text-gray-600 mb-8">
                    <strong>Last Updated:</strong> February 23, 2026
                </p>

                <div className="space-y-8 text-gray-700 leading-relaxed">
                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <FileText size={24} className="text-primary" />
                            1. Acceptance of Terms
                        </h2>
                        <p className="mb-4">
                            Welcome to the Mindoro Coconut Farmers Multi-Purpose Cooperative (MICACO) online platform. 
                            By accessing or using our services, you agree to be bound by these Terms of Service and all 
                            applicable laws and regulations of the Republic of the Philippines.
                        </p>
                        <p>
                            If you do not agree with any of these terms, you are prohibited from using or accessing this site.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">2. Eligibility and Membership</h2>
                        <div className="space-y-3">
                            <p><strong>2.1 Account Registration:</strong> To access certain features of the platform, you must register for an account. You agree to:</p>
                            <ul className="list-disc ml-8 space-y-2">
                                <li>Provide accurate, current, and complete information during registration</li>
                                <li>Maintain and promptly update your account information</li>
                                <li>Maintain the security and confidentiality of your password</li>
                                <li>Notify us immediately of any unauthorized use of your account</li>
                            </ul>
                            <p><strong>2.2 Account Approval:</strong> All accounts are subject to administrative approval. MICACO reserves the right to refuse service, terminate accounts, or remove content at our sole discretion.</p>
                            <p><strong>2.3 Member Eligibility:</strong> Membership is subject to the MICACO By-Laws and the Cooperative Code of the Philippines (Republic Act No. 9520).</p>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">3. Use of Services</h2>
                        <div className="space-y-3">
                            <p><strong>3.1 Permitted Use:</strong> This platform is designed to facilitate cooperative management, member communications, project tracking, and information dissemination for MICACO members and stakeholders.</p>
                            <p><strong>3.2 Prohibited Activities:</strong> You agree NOT to:</p>
                            <ul className="list-disc ml-8 space-y-2">
                                <li>Use the platform for any unlawful purpose or in violation of Philippine laws</li>
                                <li>Attempt to gain unauthorized access to any portion of the platform</li>
                                <li>Interfere with or disrupt the platform's operation or servers</li>
                                <li>Upload or transmit viruses, malware, or any malicious code</li>
                                <li>Harass, abuse, or harm other users</li>
                                <li>Impersonate any person or entity</li>
                                <li>Collect or store personal data of other users without consent</li>
                                <li>Use automated systems (bots, scrapers) without prior written consent</li>
                            </ul>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Shield size={24} className="text-primary" />
                            4. Privacy and Data Protection
                        </h2>
                        <p className="mb-3">
                            MICACO is committed to protecting your privacy in accordance with the Data Privacy Act of 2012 
                            (Republic Act No. 10173) and its implementing rules and regulations.
                        </p>
                        <p>
                            Please refer to our <a href="/privacy-policy" className="text-primary hover:underline font-semibold">Privacy Policy</a> for 
                            detailed information about how we collect, use, and protect your personal information.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">5. Intellectual Property Rights</h2>
                        <div className="space-y-3">
                            <p><strong>5.1 Platform Ownership:</strong> All content, features, and functionality of this platform, including but not limited to text, graphics, logos, icons, images, audio clips, and software, are the exclusive property of MICACO or its licensors and are protected by Philippine and international copyright laws.</p>
                            <p><strong>5.2 User-Generated Content:</strong> By submitting content to the platform, you grant MICACO a non-exclusive, royalty-free, worldwide license to use, display, and distribute such content for cooperative purposes.</p>
                            <p><strong>5.3 Trademarks:</strong> MICACO name, logo, and related marks are trademarks of Mindoro Coconut Farmers Multi-Purpose Cooperative. Unauthorized use is prohibited.</p>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">6. Financial Transactions</h2>
                        <p className="mb-3">
                            <strong>6.1 Capital Share Contributions:</strong> Member contributions and capital share payments processed through the platform are subject to MICACO's financial policies and the Cooperative Code of the Philippines.
                        </p>
                        <p className="mb-3">
                            <strong>6.2 Transaction Records:</strong> All financial transactions are recorded and maintained in compliance with Philippine accounting standards and cooperative regulations.
                        </p>
                        <p>
                            <strong>6.3 Accuracy:</strong> While we strive for accuracy, members are responsible for verifying their transaction records and reporting discrepancies within 30 days.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">7. Disclaimer of Warranties</h2>
                        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded">
                            <p className="mb-3">
                                THE PLATFORM IS PROVIDED ON AN "AS IS" AND "AS AVAILABLE" BASIS WITHOUT WARRANTIES OF ANY KIND, 
                                EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO WARRANTIES OF MERCHANTABILITY, FITNESS 
                                FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT.
                            </p>
                            <p>
                                MICACO does not warrant that the platform will be uninterrupted, error-free, secure, or free 
                                from viruses or other harmful components.
                            </p>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">8. Limitation of Liability</h2>
                        <p className="mb-3">
                            To the fullest extent permitted by Philippine law, MICACO shall not be liable for any indirect, 
                            incidental, special, consequential, or punitive damages arising from or related to your use of the platform.
                        </p>
                        <p>
                            MICACO's total liability for any claims arising from these Terms or the platform shall not exceed 
                            the amount of capital contributions paid by you in the six (6) months preceding the claim.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">9. Indemnification</h2>
                        <p>
                            You agree to indemnify, defend, and hold harmless MICACO, its officers, directors, employees, and 
                            members from any claims, liabilities, damages, losses, or expenses arising from:
                        </p>
                        <ul className="list-disc ml-8 mt-3 space-y-2">
                            <li>Your use of the platform</li>
                            <li>Your violation of these Terms</li>
                            <li>Your violation of any rights of another party</li>
                            <li>Your violation of any Philippine laws or regulations</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">10. Modifications to Terms</h2>
                        <p className="mb-3">
                            MICACO reserves the right to modify these Terms at any time. We will notify users of material 
                            changes via email or platform notification at least 30 days before the changes take effect.
                        </p>
                        <p>
                            Your continued use of the platform after changes constitutes acceptance of the modified Terms.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">11. Termination</h2>
                        <div className="space-y-3">
                            <p><strong>11.1 By User:</strong> You may request account termination by contacting MICACO administration.</p>
                            <p><strong>11.2 By MICACO:</strong> We may suspend or terminate your account immediately, without notice, for:</p>
                            <ul className="list-disc ml-8 space-y-2">
                                <li>Violation of these Terms</li>
                                <li>Fraudulent or illegal activities</li>
                                <li>Termination of cooperative membership</li>
                                <li>Extended inactivity (as defined in MICACO policies)</li>
                            </ul>
                            <p><strong>11.3 Effect of Termination:</strong> Upon termination, your right to use the platform immediately ceases. MICACO may retain certain data as required by law or cooperative records retention policies.</p>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">12. Governing Law and Dispute Resolution</h2>
                        <div className="space-y-3">
                            <p><strong>12.1 Governing Law:</strong> These Terms shall be governed by and construed in accordance with the laws of the Republic of the Philippines, including:</p>
                            <ul className="list-disc ml-8 space-y-2">
                                <li>The Cooperative Code of the Philippines (R.A. 9520)</li>
                                <li>The Data Privacy Act of 2012 (R.A. 10173)</li>
                                <li>The Electronic Commerce Act of 2000 (R.A. 8792)</li>
                            </ul>
                            <p><strong>12.2 Venue:</strong> Any legal action or proceeding shall be brought exclusively in the courts of Oriental Mindoro, Philippines.</p>
                            <p><strong>12.3 Dispute Resolution:</strong> Members agree to first attempt resolution through MICACO's internal dispute resolution mechanisms before pursuing legal action.</p>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">13. Severability</h2>
                        <p>
                            If any provision of these Terms is found to be unlawful, void, or unenforceable, that provision 
                            shall be deemed severable and shall not affect the validity and enforceability of the remaining provisions.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">14. Contact Information</h2>
                        <div className="bg-green-50 border-l-4 border-primary p-6 rounded">
                            <p className="font-semibold mb-3">For questions or concerns regarding these Terms of Service:</p>
                            <div className="space-y-2">
                                <p><strong>Mindoro Coconut Farmers Multi-Purpose Cooperative (MICACO)</strong></p>
                                <p>Email: <a href="mailto:info@micaco.coop" className="text-primary hover:underline">info@micaco.coop</a></p>
                                <p>Address: Oriental Mindoro, Philippines</p>
                                <p>Cooperative Development Authority (CDA) Registration: [Registration Number]</p>
                            </div>
                        </div>
                    </section>

                    <section className="border-t pt-6 mt-8">
                        <div className="flex items-start gap-3 bg-blue-50 p-4 rounded-lg">
                            <AlertCircle className="text-blue-600 flex-shrink-0 mt-1" size={20} />
                            <p className="text-sm text-blue-900">
                                <strong>Important Notice:</strong> By creating an account and using the MICACO platform, 
                                you acknowledge that you have read, understood, and agree to be bound by these Terms of Service.
                            </p>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    </div>
);
