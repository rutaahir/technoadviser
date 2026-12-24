export function SolutionLineArt({ id }: { id: string }) {
  return (
    <svg
      className="ta-solution-lineart"
      viewBox="0 0 320 200"
      fill="none"
      aria-hidden="true"
    >
      {id === "corporate-websites" && (
        <>
          <rect className="la-navy" x="20" y="22" width="210" height="142" rx="12" />
          <path className="la-navy" d="M20 48 H230" />
          <circle className="la-orange" cx="38" cy="35" r="3.5" />
          <circle className="la-orange" cx="50" cy="35" r="3.5" />
          <circle className="la-navy" cx="62" cy="35" r="3.5" />
          <rect className="la-orange" x="36" y="64" width="92" height="54" rx="7" />
          <path className="la-orange" d="M46 106 L72 82 L94 98 L118 76" />
          <path className="la-navy" d="M142 68 H212 M142 82 H200 M142 96 H188 M142 110 H176" />
          <rect className="la-orange" x="36" y="130" width="54" height="18" rx="9" />
          <rect className="la-navy" x="210" y="76" width="84" height="106" rx="12" />
          <path className="la-dashed" d="M222 98 H282 M222 114 H270 M222 130 H276" />
          <circle className="la-orange" cx="252" cy="156" r="10" />
        </>
      )}

      {id === "ecommerce-portals" && (
        <>
          <path className="la-navy" d="M34 52 H70 L94 134 H206 L228 66 H76" />
          <circle className="la-orange" cx="106" cy="158" r="13" />
          <circle className="la-orange" cx="192" cy="158" r="13" />
          <rect className="la-orange" x="104" y="80" width="38" height="36" rx="5" />
          <rect className="la-navy" x="150" y="86" width="42" height="30" rx="5" />
          <path className="la-dashed" d="M244 46 H292 V130 H244 Z" />
          <path className="la-orange" d="M256 46 C256 30, 280 30, 280 46" />
          <path className="la-orange" d="M254 84 L268 72 L282 84" />
          <path className="la-dashed" d="M18 82 H48 M24 100 H54" />
        </>
      )}

      {id === "utility-mobile-apps" && (
        <>
          <rect className="la-navy" x="110" y="16" width="96" height="168" rx="18" />
          <path className="la-navy" d="M144 30 H172 M148 172 H168" />
          <rect className="la-orange" x="124" y="44" width="68" height="42" rx="8" />
          <path className="la-orange" d="M134 74 L148 58 L162 66 L180 50" />
          <rect className="la-navy" x="124" y="96" width="30" height="30" rx="7" />
          <rect className="la-navy" x="162" y="96" width="30" height="30" rx="7" />
          <path className="la-orange" d="M126 142 H190 M126 154 H174" />
          <circle className="la-dashed" cx="62" cy="86" r="24" />
          <circle className="la-orange" cx="62" cy="86" r="8" />
          <path className="la-dashed" d="M86 86 H110 M206 64 H256" />
          <rect className="la-orange" x="256" y="46" width="44" height="36" rx="8" />
        </>
      )}

      {id === "erp" && (
        <>
          <circle className="la-orange" cx="160" cy="96" r="28" />
          <circle className="la-navy" cx="160" cy="96" r="12" />
          <path className="la-orange" d="M160 58 V68 M160 124 V134 M122 96 H132 M188 96 H198 M133 69 L140 76 M180 116 L187 123 M187 69 L180 76 M140 116 L133 123" />
          <rect className="la-navy" x="30" y="24" width="76" height="46" rx="8" />
          <rect className="la-navy" x="214" y="24" width="76" height="46" rx="8" />
          <rect className="la-navy" x="30" y="130" width="76" height="46" rx="8" />
          <rect className="la-navy" x="214" y="130" width="76" height="46" rx="8" />
          <path className="la-dashed" d="M106 47 L138 74 M214 47 L182 74 M106 153 L138 118 M214 153 L182 118" />
          <path className="la-orange" d="M44 42 H90 M44 54 H78 M228 42 H274 M228 54 H262" />
        </>
      )}

      {id === "crm" && (
        <>
          <circle className="la-orange" cx="160" cy="68" r="22" />
          <path className="la-orange" d="M122 122 C122 96, 198 96, 198 122" />
          <circle className="la-navy" cx="62" cy="58" r="16" />
          <path className="la-navy" d="M36 96 C36 78, 88 78, 88 96" />
          <circle className="la-navy" cx="258" cy="58" r="16" />
          <path className="la-navy" d="M232 96 C232 78, 284 78, 284 96" />
          <path className="la-dashed" d="M84 62 L134 68 M236 62 L186 68" />
          <rect className="la-navy" x="88" y="136" width="144" height="44" rx="10" />
          <path className="la-orange" d="M106 154 H188 M106 166 H162" />
          <circle className="la-orange" cx="210" cy="158" r="8" />
        </>
      )}

      {id === "hotel-management" && (
        <>
          <path className="la-navy" d="M60 154 H260 M76 154 C76 82, 244 82, 244 154" />
          <path className="la-orange" d="M160 56 V82 M142 56 H178" />
          <path className="la-navy" d="M44 170 H276" />
          <path className="la-dashed" d="M106 110 C124 96, 142 92, 160 92" />
          <path className="la-orange" d="M226 42 C240 48, 248 60, 250 74 M242 32 C260 42, 270 58, 272 78" />
          <rect className="la-navy" x="28" y="34" width="66" height="44" rx="8" />
          <path className="la-orange" d="M42 50 H80 M42 62 H68" />
        </>
      )}

      {id === "restaurant-management" && (
        <>
          <path className="la-navy" d="M64 148 H256 M76 148 C76 74, 244 74, 244 148" />
          <circle className="la-orange" cx="160" cy="64" r="9" />
          <path className="la-navy" d="M44 166 H276" />
          <path className="la-orange" d="M120 48 C114 34, 126 24, 120 14 M160 44 C154 30, 166 20, 160 10 M200 48 C194 34, 206 24, 200 14" />
          <path className="la-navy" d="M36 52 V128 M26 52 V82 C26 92, 46 92, 46 82 V52" />
          <path className="la-orange" d="M284 52 V128 M284 52 C296 64, 296 90, 284 96" />
        </>
      )}

      {id === "delivery-management" && (
        <>
          <rect className="la-navy" x="48" y="64" width="128" height="78" rx="10" />
          <path className="la-navy" d="M176 86 H232 L258 114 V142 H176" />
          <circle className="la-orange" cx="96" cy="148" r="18" />
          <circle className="la-navy" cx="96" cy="148" r="7" />
          <circle className="la-orange" cx="220" cy="148" r="18" />
          <circle className="la-navy" cx="220" cy="148" r="7" />
          <path className="la-dashed" d="M36 42 C100 18, 200 18, 266 48" />
          <circle className="la-orange" cx="266" cy="48" r="9" />
          <path className="la-orange" d="M18 92 H42 M12 110 H42 M74 96 H148 M74 112 H128" />
        </>
      )}

      {id === "inventory-management" && (
        <>
          <path className="la-navy" d="M160 22 L250 62 V142 L160 182 L70 142 V62 Z" />
          <path className="la-navy" d="M70 62 L160 102 L250 62 M160 102 V182" />
          <path className="la-orange" d="M115 42 L205 82 M115 82 L205 42" />
          <rect className="la-orange" x="26" y="42" width="52" height="114" rx="8" />
          <path className="la-navy" d="M38 66 H66 M38 86 H66 M38 106 H66 M38 126 H58" />
          <path className="la-dashed" d="M268 58 V138 M280 58 V138 M292 58 V138" />
        </>
      )}

      {id === "hospital-management" && (
        <>
          <rect className="la-navy" x="72" y="24" width="176" height="148" rx="20" />
          <path className="la-orange" d="M144 52 H176 V82 H206 V114 H176 V144 H144 V114 H114 V82 H144 Z" />
          <path className="la-orange" d="M20 98 H78 L96 68 L118 130 L136 98 H152" />
          <path className="la-dashed" d="M248 98 H300" />
          <circle className="la-navy" cx="274" cy="56" r="16" />
          <path className="la-navy" d="M274 72 V128" />
        </>
      )}

      {id === "tours-travel-management" && (
        <>
          <circle className="la-navy" cx="116" cy="108" r="64" />
          <path className="la-dashed" d="M52 108 H180 M116 44 C86 72, 86 144, 116 172 M116 44 C146 72, 146 144, 116 172" />
          <path className="la-orange" d="M174 68 L286 30 L240 94 L268 124 L220 108 L194 140 Z" />
          <path className="la-dashed" d="M72 152 C140 168, 220 154, 278 106" />
          <circle className="la-orange" cx="278" cy="106" r="7" />
        </>
      )}

      {id === "appointment-management" && (
        <>
          <rect className="la-navy" x="34" y="34" width="188" height="140" rx="14" />
          <path className="la-navy" d="M34 68 H222 M76 20 V44 M180 20 V44" />
          <path className="la-dashed" d="M60 96 H104 M120 96 H164 M180 96 H204 M60 124 H104 M120 124 H164 M60 152 H124" />
          <circle className="la-orange" cx="248" cy="118" r="46" />
          <circle className="la-navy" cx="248" cy="118" r="34" />
          <path className="la-orange" d="M248 96 V118 L266 128" />
        </>
      )}
    </svg>
  );
}
