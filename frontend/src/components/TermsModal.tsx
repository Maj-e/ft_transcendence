// frontend/src/components/TermsModal.tsx
//
// Modal overlay that displays the Privacy Policy and Terms of Service.
// Used in the registration flow (SetPassword page).

import { useEffect, useRef } from "react";

interface TermsModalProps {
  open: boolean;
  onClose: () => void;
}

export default function TermsModal({ open, onClose }: TermsModalProps) {
  const backdropRef = useRef<HTMLDivElement>(null);

  // Close on Escape key
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === backdropRef.current) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl max-h-[80vh] border-2 border-white/20 bg-black/95 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h2 className="text-white text-sm font-bold tracking-widest uppercase">
            Privacy Policy &amp; Terms of Service
          </h2>
          <button
            onClick={onClose}
            className="text-white/40 hover:text-white transition-colors text-lg leading-none"
            aria-label="Close"
          >
            &#10005;
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 text-white/80 text-xs font-mono leading-relaxed space-y-6">
          {/* ── Privacy Policy ── */}
          <section>
            <h3 className="text-white text-sm font-bold tracking-wider uppercase mb-3">
              Privacy Policy
            </h3>
            <p className="text-white/50 text-[10px] mb-4">
              Project: ft_transcendence &mdash; Last updated: March 05, 2026
            </p>

            <h4 className="text-white/90 font-bold mt-4 mb-1">1. Introduction</h4>
            <p>
              This Privacy Policy describes how the ft_transcendence project collects, uses, and manages user data.
              ft_transcendence is a purely academic project developed by students of 42 Málaga for evaluation and
              internal use within the 42 network.
            </p>
            <p className="mt-2">
              The project is developed and maintained by: <span className="text-white">chanin, hgamiz-g, mjeannin, jmondon</span>.
              Contact: &lt;login&gt;@student.42malaga.com.
            </p>
            <p className="mt-2">
              This service is not intended for public use and is only accessible to registered 42 students.
            </p>

            <h4 className="text-white/90 font-bold mt-4 mb-1">2. Data Collected</h4>
            <p>
              The system only collects and stores publicly available information from the 42 intra network required
              to create and maintain a user profile: 42 intra login, public profile information, cursus level,
              approved projects, evaluation metrics, profile picture, status message, and friend relationships.
            </p>

            <h4 className="text-white/90 font-bold mt-4 mb-1">3. Purpose of Data Processing</h4>
            <p>
              Collected information is used solely for: creating and maintaining a user profile, allowing character
              customization based on academic progression, enabling in-game ranking and progression, supporting
              the friend system, and displaying user information according to privacy settings. The project does
              not use personal data for analytics, advertising, tracking, or commercial purposes.
            </p>

            <h4 className="text-white/90 font-bold mt-4 mb-1">4. Chat System</h4>
            <p>
              The application includes a chat feature. Chat messages are not stored by the system and exist only
              during the active communication session.
            </p>

            <h4 className="text-white/90 font-bold mt-4 mb-1">5. Data Visibility and Privacy Controls</h4>
            <p>
              Users can configure privacy preferences through their profile settings. Characters are always
              visible only to friends. Users can control visibility of: status message, cursus level &amp; progression,
              approved projects, wallet/evaluation points, and friend list. Friends always have full profile access.
            </p>

            <h4 className="text-white/90 font-bold mt-4 mb-1">6. Data Storage</h4>
            <p>
              User data is stored in a database for operating the service. The project runs only on a local school
              machine during evaluation sessions and is not hosted on public servers.
            </p>

            <h4 className="text-white/90 font-bold mt-4 mb-1">7. Account Eligibility</h4>
            <p>Only registered 42 students aged 18 or older may create accounts.</p>

            <h4 className="text-white/90 font-bold mt-4 mb-1">8. User Rights</h4>
            <p>
              Users may request account and data deletion by contacting the developers via 42 student email.
              All stored data will be removed upon request.
            </p>

            <h4 className="text-white/90 font-bold mt-4 mb-1">9. Data Security</h4>
            <p>
              The project is operated locally within the school environment. Access to user data is limited to
              the system itself. Administrators do not access personal data beyond maintenance needs.
            </p>

            <h4 className="text-white/90 font-bold mt-4 mb-1">10. Changes to This Policy</h4>
            <p>
              This Privacy Policy may be updated if project requirements change. Updates apply only to the
              academic scope.
            </p>
          </section>

          {/* ── Divider ── */}
          <div className="border-t border-white/10" />

          {/* ── Terms of Service ── */}
          <section>
            <h3 className="text-white text-sm font-bold tracking-wider uppercase mb-3">
              Terms of Service
            </h3>
            <p className="text-white/50 text-[10px] mb-4">
              Project: ft_transcendence
            </p>

            <h4 className="text-white/90 font-bold mt-4 mb-1">1. Acceptance of Terms</h4>
            <p>
              By registering or using ft_transcendence, users agree to these Terms of Service. The service is
              a student academic project developed at 42 Málaga for educational and evaluation purposes.
            </p>

            <h4 className="text-white/90 font-bold mt-4 mb-1">2. Eligibility</h4>
            <p>
              Users must be registered students of the 42 network, at least 18 years of age, and use their
              valid 42 intra account for identification.
            </p>

            <h4 className="text-white/90 font-bold mt-4 mb-1">3. Nature of the Service</h4>
            <p>
              ft_transcendence is an online multiplayer battle royale RPG game that integrates publicly available
              academic data from the 42 intra network for gameplay customization. It exists only for academic
              evaluation, internal testing, and gameplay among students. It is not a commercial product.
            </p>

            <h4 className="text-white/90 font-bold mt-4 mb-1">4. User Accounts</h4>
            <p>
              Users are responsible for their account usage. The system retrieves publicly available 42 intra
              information to create user profiles. Users may customize their profile picture, status message,
              and in-game characters. Account deletion may be requested at any time.
            </p>

            <h4 className="text-white/90 font-bold mt-4 mb-1">5. Friend System</h4>
            <p>
              Users must explicitly add each other as friends. Certain profile data and characters are only
              visible to friends.
            </p>

            <h4 className="text-white/90 font-bold mt-4 mb-1">6. Chat Usage</h4>
            <p>
              Users agree not to harass or threaten other users, send abusive, illegal, or inappropriate content,
              or attempt to disrupt the service. Chat messages are not stored, but inappropriate behavior may
              result in administrative action.
            </p>

            <h4 className="text-white/90 font-bold mt-4 mb-1">7. Acceptable Use</h4>
            <p>
              Users agree not to exploit bugs or vulnerabilities, access unauthorized data, interfere with
              system operation, impersonate other users, or misuse the service. Violations may result in
              account removal.
            </p>

            <h4 className="text-white/90 font-bold mt-4 mb-1">8. Service Availability</h4>
            <p>
              The service runs only on local school infrastructure during evaluation sessions. Availability
              is not guaranteed.
            </p>

            <h4 className="text-white/90 font-bold mt-4 mb-1">9. Limitation of Liability</h4>
            <p>
              The developers provide the service without guarantees or warranties and are not responsible for
              loss of in-game progress, service interruptions, or data loss.
            </p>

            <h4 className="text-white/90 font-bold mt-4 mb-1">10. Account Termination</h4>
            <p>
              Accounts may be removed if the user violates these terms, the account is inactive, or the
              project is reset for evaluation. Users may also request voluntary deletion.
            </p>

            <h4 className="text-white/90 font-bold mt-4 mb-1">11. Modifications</h4>
            <p>
              These Terms of Service may be modified if required by the academic project. Continued use
              constitutes acceptance of any updated terms.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/10">
          <button
            onClick={onClose}
            className="w-full border-2 border-white/30 bg-black text-white uppercase font-mono font-bold text-xs tracking-wider px-4 py-2.5 cursor-pointer transition-all hover:border-white hover:shadow-[0_0_10px_rgba(255,255,255,0.2)]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
