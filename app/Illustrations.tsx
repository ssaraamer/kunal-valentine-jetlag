// Tiny printed menu illustrations drawn on a common 100 × 70 artboard.
export function Dish({ id }: { id: number }) {
  return (
    <svg className="dish" viewBox="0 0 100 70" aria-hidden="true">
      <ellipse cx="52" cy="60" rx="39" ry="6" fill="#133a651c" />
      <g
        stroke="#0a2547"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {id < 2 ? (
          <g transform="rotate(-10 50 32)">
            <ellipse cx="50" cy="42" rx="38" ry="18" fill="#c25d23" />
            <path
              d="M12 34Q5 45 24 45L32 52L50 50L66 54L82 45Q95 43 88 32Z"
              fill={id ? "#96c857" : "#fff6c7"}
            />
            <ellipse cx="50" cy="30" rx="38" ry="20" fill="#f6a53d" />
            <ellipse cx="50" cy="27" rx="12" ry="6" fill="#9a4e26" />
            {id === 0 ? (
              <path
                d="M14 27Q16 11 41 11Q69 6 84 23Q81 33 68 29Q57 15 37 27Q24 39 14 27"
                fill="#ffb7ad"
              />
            ) : null}
            {[22, 32, 40, 52, 61, 71, 76].map((x, n) => (
              <path
                key={n}
                d={"M" + x + " " + [25, 19, 39, 15, 36, 23, 33][n] + "l3 2"}
                stroke={id ? "#fff1bf" : "#bf3544"}
              />
            ))}
          </g>
        ) : (
          <>
            <path
              d="M12 30Q18 63 50 61Q81 63 88 30Z"
              fill={["#2878c8", "#db8637", "#f2723f", "#2265c1"][id - 2]}
            />
            <ellipse
              cx="50"
              cy="30"
              rx="38"
              ry="14"
              fill={["#fa6f37", "#fed696", "#ffca66", "#eaf3cb"][id - 2]}
            />
            {id === 2 ? (
              <>
                <path d="M29 29Q40 20 53 29T72 30" stroke="white" fill="none" />
                <path d="M44 22Q32 10 50 11L55 22" fill="#76b83c" />
              </>
            ) : id === 3 ? (
              [30, 51, 71].map((x, n) => (
                <g
                  key={x}
                  transform={"translate(" + x + " " + (n === 1 ? 26 : 34) + ")"}
                >
                  <path
                    d="M-14 0Q-18 -9 0 -19Q18 -9 14 0Q0 9 -14 0"
                    fill="#fff9e4"
                  />
                  <path d="M0 -17l-5 9m5 -9 5 9" />
                </g>
              ))
            ) : id === 4 ? (
              <>
                <path d="M40 24L87 3M43 27L94 9" strokeWidth="4" />
                <path
                  d="M29 33Q53 11 66 30T43 31T76 34"
                  fill="none"
                  stroke="#bb5822"
                />
              </>
            ) : (
              <>
                <path d="M20 29L49 14 69 25 39 39Z" fill="#ff8861" />
                <path d="M30 24L48 34M39 20L56 30" stroke="white" />
                <circle cx="69" cy="33" r="7" fill="#94bb4d" />
              </>
            )}
            <path d="M24 47Q49 62 76 47" stroke="white" fill="none" />
          </>
        )}
      </g>
    </svg>
  );
}
