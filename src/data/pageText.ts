/**
 * Built-in text for pages an admin has not written yet. The website shows it, and the page editor
 * offers it as the starting point, so both always begin from the same words.
 */
export interface BuiltInPage {
  title: string;
  html: string;
}

export const BUILT_IN_PAGES: Record<string, BuiltInPage> = {
  'privacy-policy': {
    title: 'Privacy Policy',
    html: `
<p>At CityTourCabs, we are committed to protecting your privacy and ensuring the security of your personal information. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our cab and tour services.</p>
<h2>Information We Collect</h2>
<h3>Personal Information</h3>
<p>When you book a tour or use our services, we may collect:</p>
<ul>
<li>Name and contact information (phone number, email address)</li>
<li>Pickup and drop-off locations</li>
<li>Travel dates and preferences</li>
<li>Payment information (processed securely through our payment partners)</li>
<li>Special requirements or requests for your journey</li>
</ul>
<h3>Automatically Collected Information</h3>
<p>We may automatically collect certain information when you visit our website:</p>
<ul>
<li>IP address and browser type</li>
<li>Device information</li>
<li>Pages visited and time spent on our website</li>
<li>Referring website addresses</li>
</ul>
<h2>How We Use Your Information</h2>
<p>We use the information we collect to:</p>
<ul>
<li>Process and confirm your cab and tour bookings</li>
<li>Communicate with you regarding your itinerary and updates</li>
<li>Provide customer support and resolve any issues</li>
<li>Improve our services and enhance passenger safety</li>
<li>Send booking confirmations, invoices, and service reminders</li>
<li>Comply with applicable legal and regulatory obligations</li>
</ul>
<h2>Information Sharing and Disclosure</h2>
<p>We may share your information with:</p>
<ul>
<li><strong>Our Drivers:</strong> To facilitate your tour or cab service</li>
<li><strong>Service Providers:</strong> Third-party companies that help us operate our business (payment processors, communication platforms)</li>
<li><strong>Legal Authorities:</strong> When required by law or to protect our rights and safety</li>
</ul>
<p><strong>We do not sell, rent, or trade your personal information to third parties for marketing purposes.</strong></p>
<h2>Data Security</h2>
<p>We implement appropriate technical and organizational security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, please note that no method of transmission over the Internet or electronic storage is 100% secure.</p>
<h2>Your Rights</h2>
<p>You have the right to:</p>
<ul>
<li>Access the personal information we hold about you</li>
<li>Request correction of inaccurate or incomplete information</li>
<li>Request deletion of your personal information (subject to legal obligations)</li>
<li>Opt-out of marketing communications at any time</li>
<li>Withdraw consent for data processing (where applicable)</li>
</ul>
<h2>Cookies and Tracking Technologies</h2>
<p>Our website may use cookies and similar tracking technologies to enhance your browsing experience. You can control cookie settings through your browser preferences. Please note that disabling cookies may affect the functionality of our website.</p>
<h2>Third-Party Links</h2>
<p>Our website may contain links to third-party websites. We are not responsible for the privacy practices or content of these external sites. We encourage you to review the privacy policies of any third-party sites you visit.</p>
<h2>Children's Privacy</h2>
<p>Our services are not intended for children under the age of 13. We do not knowingly collect personal information from children. If you believe we have collected information from a child, please contact us immediately.</p>
<h2>Changes to This Privacy Policy</h2>
<p>We may update this Privacy Policy from time to time to reflect changes in our practices or legal requirements. We will notify you of any material changes by posting the updated policy on our website with a new “Last Updated” date.</p>`,
  },
  terms: {
    title: 'Terms & Conditions / Cancellation Policy',
    html: `
<h2>1. Booking &amp; Confirmation</h2>
<p>All bookings with City Tour Cabs are confirmed subject to vehicle and driver availability. Once your enquiry is accepted, you will receive driver and vehicle details via WhatsApp or SMS.</p>
<h2>2. Tariff &amp; Inclusions</h2>
<ul>
<li>Car hire charges include vehicle fuel and chauffeur services.</li>
<li><strong>Toll charges, parking fees, and entry tickets</strong> at monuments are NOT included in the base package and must be paid by the customer on actuals.</li>
<li>Package hours and kilometres start from doorstep pickup point to pickup point.</li>
</ul>
<h2>3. Cancellation Policy</h2>
<ul>
<li>Free cancellation if informed at least 12 hours prior to scheduled pickup.</li>
<li>A cancellation fee of <strong>₹500</strong> is applicable if the booking is cancelled after the arrival of the driver at the pickup address.</li>
</ul>
<h2>4. Extra Kilometres &amp; Hours</h2>
<p>Any usage beyond the booked package hours or kilometres will be charged according to the standard extra-km and extra-hour rates displayed on the vehicle rate card.</p>
<h2>5. Night Allowance</h2>
<p>For Tempo Travellers and outstation journeys running past 11:00 PM, a standard night allowance of ₹500 is applicable.</p>`,
  },
  about: {
    title: 'About Us',
    html: `
<h2>Welcome to CityTourCabs</h2>
<p>We make city travel easy, affordable, and comfortable with fast doorstep pickup and drop, reliable service, and friendly professional drivers who truly care about your experience.</p>`,
  },
};
