import { materials, motions, type Settings } from "../library/settings";
import { finishes } from "../library/finishes";
import type { Entry } from "../library/catalog";
type Props = {
  item: Entry;
  o: Settings;
  change: (values: Partial<Settings>) => void;
};
export function Controls({ item, o, change }: Props) {
  function slider(
    key: keyof Settings,
    label: string,
    max = 1,
    min = 0,
    step = 0.01,
  ) {
    const value = Number(o[key]);
    return (
      <label>
        {label}
        <output>{value}</output>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => change({ [key]: +e.target.value })}
        />
      </label>
    );
  }
  function toggle(key: keyof Settings, label: string) {
    return (
      <label>
        {label}
        <input
          type="checkbox"
          checked={!!o[key]}
          onChange={(e) => change({ [key]: e.target.checked })}
        />
      </label>
    );
  }
  function select(key: keyof Settings, label: string, values: string[]) {
    return (
      <label>
        {label}
        <select
          value={String(o[key])}
          onChange={(e) => {
            const v = e.target.value;
            if (key === "material") {
              const matte = v === "Matte",
                metal = ["Chrome", "Liquid metal"].includes(v);
              change({
                material: v,
                metalness: matte ? 0 : metal ? 1 : 0.72,
                roughness: matte ? 0.92 : metal ? 0.09 : 0.21,
              });
            } else change({ [key]: v });
          }}
        >
          {values.map((v) => (
            <option key={v} value={v}>
              {v === "Signature" ? item.signature : v}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <aside>
      <details open>
        <summary>Appearance</summary>
        {select("material", "Material", materials)}
        <div className="finishes">
          {[{ name: "Original", colors: item.colors }, ...finishes].map(
            ({ name, colors }) => {
              const c = colors.split(" ");
              return (
                <button
                  key={name}
                  title={name}
                  aria-label={name}
                  onClick={() =>
                    change({ color: "#" + c[3], secondary: "#" + c[5] })
                  }
                  style={{
                    background:
                      "linear-gradient(135deg," +
                      c.map((s) => "#" + s).join(",") +
                      ")",
                  }}
                />
              );
            },
          )}
        </div>
        {(["color", "secondary"] as const).map((k) => (
          <label key={k}>
            {k === "color" ? "Primary" : "Secondary"}
            <input
              type="color"
              value={o[k]}
              onChange={(e) => change({ [k]: e.target.value })}
            />
          </label>
        ))}
        {o.material !== "Studio" && (
          <>
            {slider("metalness", "Metalness")}
            {slider("roughness", "Roughness")}
          </>
        )}
        {slider("opacity", "Opacity")}
        {["Glass", "Crystal"].includes(o.material) &&
          slider("transmission", "Transmission")}
        {toggle("wireframe", "Wireframe")}
        <label>
          Background
          <input
            type="color"
            value={o.background === "transparent" ? "#171820" : o.background}
            onChange={(e) => change({ background: e.target.value })}
          />
        </label>
        <label>
          Transparent
          <input
            type="checkbox"
            checked={o.background === "transparent"}
            onChange={(e) =>
              change({
                background: e.target.checked ? "transparent" : "#171820",
              })
            }
          />
        </label>
      </details>
      <details open>
        <summary>Motion</summary>
        {select("animation", "Animation", motions)}
        {slider("speed", "Speed", 3)}
        {select("axis", "Rotation axis", ["x", "y", "z"])}
        {toggle("autoRotate", "Auto rotate")}
        <label>
          Reverse
          <input
            type="checkbox"
            checked={o.direction < 0}
            onChange={() => change({ direction: -o.direction })}
          />
        </label>
        {slider("floatIntensity", "Float", 0.4)}
        {slider("breathing", "Breathing", 0.3)}
        {slider("sensitivity", "Sensitivity", 2)}
        {toggle("interactive", "Pointer response")}
        {toggle("enableDrag", "Drag to rotate")}
      </details>
      <details>
        <summary>Lighting</summary>
        {select("environment", "Environment", ["Studio", "Cool", "Sunset"])}
        {slider("ambient", "Ambient", 4)}
        {slider("lightX", "Key X", 8, -8, 0.1)}
        {slider("lightY", "Key Y", 8, -8, 0.1)}
        {slider("lightZ", "Key Z", 8, -8, 0.1)}
        {slider("reflection", "Reflections", 4)}
        {slider("shadow", "Shadow")}
        {slider("bloom", "Glow", 2)}
      </details>
      <details>
        <summary>Geometry</summary>
        {slider("size", "Size", 2, 0.25)}
        {slider("segments", "Segment detail", 1, 0.3, 0.1)}
        {slider("thickness", "Part scale", 1.5, 0.2)}
        {slider("spacing", "Spacing", 2, 0.2)}
        {slider("twist", "Twist", 4, -4)}
        {slider("layers", "Visible parts", 1, 0.1, 0.05)}
      </details>
    </aside>
  );
}
