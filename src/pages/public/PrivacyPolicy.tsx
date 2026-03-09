import React from 'react';
import { Shield, Lock, Eye, Database, UserCheck, AlertTriangle, FileText } from 'lucide-react';

export const PrivacyPolicyPage: React.FC = () => (
    <div className="py-20 bg-gray-50 min-h-screen">
        <div className="max-w-4xl mx-auto px-4">
            <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12">
                <div className="flex items-center gap-3 mb-6">
                    <Shield className="text-primary" size={32} />
                    <h1 className="text-4xl font-bold text-gray-800">Privacy Policy</h1>
                </div>
                
                <p className="text-gray-600 mb-4">
                    <strong>Last Updated:</strong> February 23, 2026
                </p>
                <p className="text-gray-600 mb-8">
                    <strong>Effective Date:</strong> February 23, 2026
                </p>

                <div className="bg-primary/10 border-l-4 border-primary p-6 rounded-lg mb-8">
                    <p className="text-gray-800 font-semibold mb-2">Data Privacy Act 2012 Compliance Notice</p>
                    <p className="text-gray-700 text-sm">
                        This Privacy Policy is designed in compliance with the Data Privacy Act of 2012 (Republic Act No. 10173) 
                        and its Implementing Rules and Regulations (IRR), as well as issuances by the National Privacy Commission (NPC) 
                        of the Philippines.
                    </p>
                </div>

                <div className="space-y-8 text-gray-700 leading-relaxed">
                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <FileText size={24} className="text-primary" />
                            1. Introduction and Data Controller Information
                        </h2>
                        <p className="mb-4">
                            Mindoro Coconut Farmers Multi-Purpose Cooperative (MICACO) ("we," "our," or "us") is committed 
                            to protecting the privacy and security of your personal data. This Privacy Policy explains how 
                            we collect, use, disclose, and safeguard your information when you use our online platform and services.
                        </p>
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <p className="font-semibold mb-2">Data Controller:</p>
                            <p><strong>Mindoro Coconut Farmers Multi-Purpose Cooperative (MICACO)</strong></p>
                            <p>Registered Address: Oriental Mindoro, Philippines</p>
                            <p>CDA Registration: [Registration Number]</p>
                            <p>Contact Email: <a href="mailto:privacy@micaco.coop" className="text-primary hover:underline">privacy@micaco.coop</a></p>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Database size={24} className="text-primary" />
                            2. Personal Information We Collect
                        </h2>
                        <p className="mb-4">
                            Under the Data Privacy Act of 2012, "personal information" refers to any information from which 
                            the identity of an individual can be reasonably and directly ascertained, or when combined with 
                            other information would directly and certainly identify an individual.
                        </p>
                        
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-xl font-semibold text-gray-800 mb-3">2.1 Information You Provide Directly</h3>
                                <p className="mb-2">When you register or use our services, we may collect:</p>
                                <ul className="list-disc ml-8 space-y-2">
                                    <li><strong>Identity Information:</strong> Full name, date of birth, government-issued ID numbers</li>
                                    <li><strong>Contact Information:</strong> Email address, phone number, mailing address</li>
                                    <li><strong>Membership Information:</strong> Membership number, capital share contributions, member status</li>
                                    <li><strong>Financial Information:</strong> Transaction history, payment details, loan records</li>
                                    <li><strong>Account Credentials:</strong> Username, password (encrypted), security questions</li>
                                    <li><strong>Communications:</strong> Messages sent through the platform, support inquiries, feedback</li>
                                </ul>
                            </div>

                            <div>
                                <h3 className="text-xl font-semibold text-gray-800 mb-3">2.2 Information Collected Automatically</h3>
                                <ul className="list-disc ml-8 space-y-2">
                                    <li><strong>Usage Data:</strong> Pages visited, features used, time spent on platform, click patterns</li>
                                    <li><strong>Device Information:</strong> IP address, browser type and version, operating system, device identifiers</li>
                                    <li><strong>Log Data:</strong> Access times, error logs, security logs</li>
                                    <li><strong>Cookies and Tracking:</strong> Session cookies, preference cookies, analytics cookies</li>
                                </ul>
                            </div>

                            <div>
                                <h3 className="text-xl font-semibold text-gray-800 mb-3">2.3 Sensitive Personal Information</h3>
                                <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded">
                                    <p className="mb-2">
                                        Under the Data Privacy Act, sensitive personal information includes information about an 
                                        individual's race, health, genetic data, sexual orientation, political opinions, religious beliefs, 
                                        and other similar information. We do NOT intentionally collect sensitive personal information 
                                        unless required for specific cooperative purposes and with your explicit consent.
                                    </p>
                                    <p>
                                        If sensitive data is required, we will obtain your explicit written consent and implement 
                                        additional security measures.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Eye size={24} className="text-primary" />
                            3. Legal Basis and Purpose of Data Processing
                        </h2>
                        <p className="mb-4">
                            We process your personal information on the following legal grounds as recognized under the Data Privacy Act:
                        </p>
                        
                        <div className="space-y-4">
                            <div className="border-l-4 border-green-500 pl-4">
                                <h3 className="font-semibold text-lg mb-2">3.1 Consent</h3>
                                <p>You have explicitly consented to the processing of your personal data for specific purposes when you register and agree to this Privacy Policy.</p>
                            </div>

                            <div className="border-l-4 border-blue-500 pl-4">
                                <h3 className="font-semibold text-lg mb-2">3.2 Contract Performance</h3>
                                <p>Processing is necessary for the performance of your membership agreement with MICACO, including:</p>
                                <ul className="list-disc ml-6 mt-2 space-y-1">
                                    <li>Managing your membership and capital contributions</li>
                                    <li>Processing financial transactions</li>
                                    <li>Providing cooperative services and benefits</li>
                                    <li>Communicating important membership information</li>
                                </ul>
                            </div>

                            <div className="border-l-4 border-purple-500 pl-4">
                                <h3 className="font-semibold text-lg mb-2">3.3 Legal Obligation</h3>
                                <p>Processing is necessary for compliance with legal obligations, including:</p>
                                <ul className="list-disc ml-6 mt-2 space-y-1">
                                    <li>Cooperative Code of the Philippines (R.A. 9520) compliance</li>
                                    <li>Tax reporting and Anti-Money Laundering (AMLA) requirements</li>
                                    <li>Cooperative Development Authority (CDA) reporting requirements</li>
                                    <li>Financial record-keeping obligations</li>
                                </ul>
                            </div>

                            <div className="border-l-4 border-orange-500 pl-4">
                                <h3 className="font-semibold text-lg mb-2">3.4 Legitimate Interests</h3>
                                <p>Processing is necessary for legitimate interests, such as:</p>
                                <ul className="list-disc ml-6 mt-2 space-y-1">
                                    <li>Fraud prevention and security monitoring</li>
                                    <li>Platform improvement and analytics</li>
                                    <li>Member communications and engagement</li>
                                    <li>Cooperative governance and administration</li>
                                </ul>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">4. How We Use Your Personal Information</h2>
                        <p className="mb-3">We use your personal information for the following purposes:</p>
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="bg-green-50 p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">Membership Management</h4>
                                <ul className="text-sm space-y-1">
                                    <li>• Account creation and maintenance</li>
                                    <li>• Member verification and authentication</li>
                                    <li>• Capital share tracking</li>
                                    <li>• Benefits distribution</li>
                                </ul>
                            </div>
                            <div className="bg-blue-50 p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">Service Delivery</h4>
                                <ul className="text-sm space-y-1">
                                    <li>• Platform access and functionality</li>
                                    <li>• Project updates and information</li>
                                    <li>• Educational content delivery</li>
                                    <li>• Customer support</li>
                                </ul>
                            </div>
                            <div className="bg-purple-50 p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">Communications</h4>
                                <ul className="text-sm space-y-1">
                                    <li>• Important announcements</li>
                                    <li>• General assembly notifications</li>
                                    <li>• Financial statements</li>
                                    <li>• Policy updates</li>
                                </ul>
                            </div>
                            <div className="bg-orange-50 p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">Compliance & Security</h4>
                                <ul className="text-sm space-y-1">
                                    <li>• Legal compliance</li>
                                    <li>• Fraud prevention</li>
                                    <li>• Security monitoring</li>
                                    <li>• Audit and reporting</li>
                                </ul>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">5. Data Sharing and Disclosure</h2>
                        <p className="mb-4">
                            We respect your privacy and limit data sharing to what is necessary for cooperative operations 
                            and legal compliance. Your personal information may be shared in the following circumstances:
                        </p>
                        
                        <div className="space-y-3">
                            <div>
                                <h3 className="font-semibold text-lg mb-2">5.1 Within MICACO</h3>
                                <p>Authorized personnel (administrators, secretaries, board members) may access your information 
                                on a need-to-know basis for cooperative operations.</p>
                            </div>

                            <div>
                                <h3 className="font-semibold text-lg mb-2">5.2 Government Agencies</h3>
                                <p>We may share data with:</p>
                                <ul className="list-disc ml-6 space-y-1">
                                    <li>Cooperative Development Authority (CDA) for compliance and reporting</li>
                                    <li>Bureau of Internal Revenue (BIR) for tax purposes</li>
                                    <li>Anti-Money Laundering Council (AMLC) when required by law</li>
                                    <li>National Privacy Commission (NPC) upon lawful request</li>
                                    <li>Law enforcement agencies pursuant to valid court orders</li>
                                </ul>
                            </div>

                            <div>
                                <h3 className="font-semibold text-lg mb-2">5.3 Service Providers</h3>
                                <p>We may engage third-party service providers who assist in platform operation, such as:</p>
                                <ul className="list-disc ml-6 space-y-1">
                                    <li>Cloud hosting and storage providers</li>
                                    <li>Payment processors</li>
                                    <li>IT support and security services</li>
                                </ul>
                                <p className="mt-2">
                                    All service providers are contractually obligated to protect your data and use it only 
                                    for specified purposes in compliance with the Data Privacy Act.
                                </p>
                            </div>

                            <div>
                                <h3 className="font-semibold text-lg mb-2">5.4 Other Members (Limited)</h3>
                                <p>
                                    Your name and basic membership information may be visible to other members for cooperative 
                                    transparency, but financial and contact details remain confidential.
                                </p>
                            </div>

                            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                                <h3 className="font-semibold text-lg mb-2">5.5 What We Do NOT Do</h3>
                                <ul className="space-y-1">
                                    <li>✗ We do NOT sell your personal information to third parties</li>
                                    <li>✗ We do NOT share your data for marketing purposes without consent</li>
                                    <li>✗ We do NOT transfer data outside the Philippines without proper safeguards</li>
                                </ul>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Lock size={24} className="text-primary" />
                            6. Data Security Measures
                        </h2>
                        <p className="mb-4">
                            In compliance with the Data Privacy Act, we implement appropriate organizational, physical, 
                            and technical security measures to protect your personal information:
                        </p>
                        
                        <div className="grid md:grid-cols-3 gap-4 mb-4">
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">Technical Measures</h4>
                                <ul className="text-sm space-y-1">
                                    <li>• Data encryption (in transit and at rest)</li>
                                    <li>• Secure password hashing</li>
                                    <li>• Regular security audits</li>
                                    <li>• Firewall protection</li>
                                    <li>• Intrusion detection systems</li>
                                </ul>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">Organizational Measures</h4>
                                <ul className="text-sm space-y-1">
                                    <li>• Access controls and authorization</li>
                                    <li>• Staff training on data privacy</li>
                                    <li>• Confidentiality agreements</li>
                                    <li>• Data breach response plan</li>
                                    <li>• Regular compliance reviews</li>
                                </ul>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">Physical Measures</h4>
                                <ul className="text-sm space-y-1">
                                    <li>• Secure server facilities</li>
                                    <li>• Restricted access to data centers</li>
                                    <li>• Backup and disaster recovery</li>
                                    <li>• Secure document storage</li>
                                    <li>• Safe disposal procedures</li>
                                </ul>
                            </div>
                        </div>

                        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded">
                            <p className="flex items-start gap-2">
                                <AlertTriangle className="flex-shrink-0 mt-1" size={20} />
                                <span>
                                    <strong>Important:</strong> No method of transmission over the Internet or electronic storage 
                                    is 100% secure. While we strive to protect your personal information, we cannot guarantee 
                                    absolute security. You are responsible for maintaining the confidentiality of your account credentials.
                                </span>
                            </p>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <UserCheck size={24} className="text-primary" />
                            7. Your Rights as a Data Subject
                        </h2>
                        <p className="mb-4">
                            Under the Data Privacy Act of 2012, you have the following rights regarding your personal information:
                        </p>
                        
                        <div className="space-y-3">
                            <div className="border-l-4 border-primary pl-4">
                                <h3 className="font-semibold mb-1">7.1 Right to Be Informed</h3>
                                <p>You have the right to be informed about the collection and processing of your personal data, 
                                including purpose, extent, and manner of processing.</p>
                            </div>

                            <div className="border-l-4 border-primary pl-4">
                                <h3 className="font-semibold mb-1">7.2 Right to Access</h3>
                                <p>You have the right to reasonable access to your personal data, including:</p>
                                <ul className="list-disc ml-6 mt-1">
                                    <li>Contents of your personal data</li>
                                    <li>Sources from which data was obtained</li>
                                    <li>Names and addresses of recipients of the data</li>
                                    <li>Manner by which data was processed</li>
                                    <li>Reasons for disclosure to third parties</li>
                                </ul>
                            </div>

                            <div className="border-l-4 border-primary pl-4">
                                <h3 className="font-semibold mb-1">7.3 Right to Object</h3>
                                <p>You have the right to object to the processing of your personal data, including 
                                direct marketing, automated processing, or profiling.</p>
                            </div>

                            <div className="border-l-4 border-primary pl-4">
                                <h3 className="font-semibold mb-1">7.4 Right to Erasure or Blocking</h3>
                                <p>You have the right to suspend, withdraw, or order the blocking, removal, or destruction 
                                of your personal data when:</p>
                                <ul className="list-disc ml-6 mt-1">
                                    <li>Data is incomplete, outdated, unlawfully obtained, or no longer necessary</li>
                                    <li>You withdraw consent or object to processing</li>
                                    <li>Data is being used contrary to law or MICACO policies</li>
                                </ul>
                            </div>

                            <div className="border-l-4 border-primary pl-4">
                                <h3 className="font-semibold mb-1">7.5 Right to Rectification</h3>
                                <p>You have the right to correct inaccurate or incomplete personal data.</p>
                            </div>

                            <div className="border-l-4 border-primary pl-4">
                                <h3 className="font-semibold mb-1">7.6 Right to Data Portability</h3>
                                <p>You have the right to obtain a copy of your data in an electronic or structured format 
                                that allows for further use.</p>
                            </div>

                            <div className="border-l-4 border-primary pl-4">
                                <h3 className="font-semibold mb-1">7.7 Right to File a Complaint</h3>
                                <p>You have the right to file a complaint with the National Privacy Commission if you 
                                believe your rights have been violated.</p>
                            </div>

                            <div className="border-l-4 border-primary pl-4">
                                <h3 className="font-semibold mb-1">7.8 Right to Damages</h3>
                                <p>You have the right to be indemnified for damages sustained due to inaccurate, incomplete, 
                                outdated, false, or unlawfully obtained personal data.</p>
                            </div>
                        </div>

                        <div className="bg-green-50 p-4 rounded-lg mt-4">
                            <h3 className="font-semibold mb-2">How to Exercise Your Rights</h3>
                            <p className="mb-2">To exercise any of these rights, please contact our Data Protection Officer:</p>
                            <p>Email: <a href="mailto:privacy@micaco.coop" className="text-primary hover:underline">privacy@micaco.coop</a></p>
                            <p className="mt-2 text-sm">We will respond to your request within fifteen (15) calendar days from receipt.</p>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">8. Data Retention</h2>
                        <p className="mb-3">
                            We retain your personal information only for as long as necessary to fulfill the purposes 
                            for which it was collected and to comply with legal obligations:
                        </p>
                        <ul className="list-disc ml-6 space-y-2">
                            <li><strong>Active Members:</strong> Data retained throughout membership duration</li>
                            <li><strong>Inactive/Former Members:</strong> Essential records retained for 10 years (per CDA requirements) or as required by law</li>
                            <li><strong>Financial Records:</strong> Retained per BIR and accounting standards (minimum 10 years)</li>
                            <li><strong>Transactional Data:</strong> Retained per Anti-Money Laundering Act (minimum 5 years)</li>
                            <li><strong>Account Data:</strong> Deleted after membership termination, subject to legal retention requirements</li>
                        </ul>
                        <p className="mt-3">
                            After the retention period expires, personal data is securely deleted or anonymized.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">9. Cookies and Tracking Technologies</h2>
                        <p className="mb-3">
                            We use cookies and similar technologies to enhance your experience:
                        </p>
                        <div className="space-y-3">
                            <div>
                                <h4 className="font-semibold">Essential Cookies</h4>
                                <p className="text-sm">Required for platform functionality, authentication, and security. Cannot be disabled.</p>
                            </div>
                            <div>
                                <h4 className="font-semibold">Functional Cookies</h4>
                                <p className="text-sm">Remember your preferences and settings. Can be disabled in browser settings.</p>
                            </div>
                            <div>
                                <h4 className="font-semibold">Analytics Cookies</h4>
                                <p className="text-sm">Help us understand usage patterns to improve the platform. Can be disabled.</p>
                            </div>
                        </div>
                        <p className="mt-3 text-sm">
                            You can control cookies through your browser settings, but disabling certain cookies may limit platform functionality.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">10. Data Breach Notification</h2>
                        <p className="mb-3">
                            In accordance with the Data Privacy Act and NPC regulations, in the event of a personal 
                            data breach that is reasonably believed to have resulted in serious harm:
                        </p>
                        <ul className="list-disc ml-6 space-y-2">
                            <li>We will notify the National Privacy Commission within seventy-two (72) hours of knowledge of the breach</li>
                            <li>We will notify affected data subjects within five (5) days of confirmed breach</li>
                            <li>Notifications will include the nature of the breach, personal data affected, and measures taken</li>
                            <li>We maintain an incident response plan to minimize impact and prevent future breaches</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">11. Children's Privacy</h2>
                        <p>
                            Our platform is not intended for individuals under 18 years of age. We do not knowingly 
                            collect personal information from minors. If you believe we have inadvertently collected 
                            data from a minor, please contact us immediately so we can remove it.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">12. Changes to This Privacy Policy</h2>
                        <p className="mb-3">
                            We may update this Privacy Policy periodically to reflect changes in our practices, technology, 
                            legal requirements, or other factors. We will:
                        </p>
                        <ul className="list-disc ml-6 space-y-2">
                            <li>Post the updated policy with a new "Last Updated" date</li>
                            <li>Notify members via email or platform notification for material changes</li>
                            <li>Provide 30-day notice before changes take effect</li>
                            <li>Obtain renewed consent when required by law</li>
                        </ul>
                        <p className="mt-3">
                            Your continued use of the platform after changes constitutes acceptance of the updated Privacy Policy.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">13. Contact Information</h2>
                        <div className="bg-green-50 border-l-4 border-primary p-6 rounded-lg">
                            <p className="font-semibold mb-3">For privacy-related inquiries, requests, or complaints:</p>
                            <div className="space-y-2">
                                <p><strong>Data Protection Officer (DPO)</strong></p>
                                <p><strong>Mindoro Coconut Farmers Multi-Purpose Cooperative (MICACO)</strong></p>
                                <p>Email: <a href="mailto:privacy@micaco.coop" className="text-primary hover:underline">privacy@micaco.coop</a></p>
                                <p>General Inquiries: <a href="mailto:info@micaco.coop" className="text-primary hover:underline">info@micaco.coop</a></p>
                                <p>Address: Oriental Mindoro, Philippines</p>
                                <p className="mt-3 text-sm">Response Time: Within 15 calendar days from receipt of request</p>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">14. National Privacy Commission</h2>
                        <div className="bg-blue-50 p-4 rounded-lg">
                            <p className="mb-3">
                                If you believe your data privacy rights have been violated, you may file a complaint with:
                            </p>
                            <p><strong>National Privacy Commission</strong></p>
                            <p>5th Floor, Philippine International Convention Center (PICC)</p>
                            <p>CCP Complex, Roxas Boulevard, Pasay City 1307, Philippines</p>
                            <p>Email: <a href="mailto:info@privacy.gov.ph" className="text-primary hover:underline">info@privacy.gov.ph</a></p>
                            <p>Website: <a href="https://www.privacy.gov.ph" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">www.privacy.gov.ph</a></p>
                            <p>Hotline: (+632) 8234-2228</p>
                        </div>
                    </section>

                    <section className="border-t pt-6 mt-8">
                        <div className="bg-primary/10 p-6 rounded-lg">
                            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                                <Shield className="text-primary" size={24} />
                                Your Privacy Matters to Us
                            </h3>
                            <p className="mb-3">
                                MICACO is committed to transparent and lawful data processing in full compliance with the 
                                Data Privacy Act of 2012. We continuously review and enhance our privacy practices to 
                                protect your rights as a data subject.
                            </p>
                            <p className="text-sm">
                                By using our platform, you acknowledge that you have read, understood, and agree to 
                                this Privacy Policy and consent to the collection, use, and processing of your personal 
                                information as described herein.
                            </p>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    </div>
);
