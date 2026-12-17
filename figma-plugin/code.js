function hexToPaint(hex) {
  const channel = (start) => parseInt(hex.slice(start, start + 2), 16) / 255;

  return {
    type: "SOLID",
    color: { r: channel(1), g: channel(3), b: channel(5) },
    opacity: hex.length === 9 ? channel(7) : 1,
  };
}

const font = { family: "IBM Plex Sans", style: "Regular" };

function createText(label, hex, size) {
  const text = figma.createText();
  text.fontName = font;
  text.characters = label;
  text.fontSize = size;
  text.fills = [hexToPaint(hex)];
  return text;
}

function createBox(name, width, height, hex) {
  const box = figma.createFrame();
  box.name = name;
  box.fills = [hexToPaint(hex)];
  box.layoutMode = "HORIZONTAL";
  box.primaryAxisSizingMode = "FIXED";
  box.counterAxisSizingMode = "FIXED";
  box.resize(width, height);
  box.counterAxisAlignItems = "CENTER";
  box.paddingLeft = 16;
  return box;
}

figma.showUI(__html__, { width: 360, height: 300 });

figma.ui.onmessage = async (message) => {
  await figma.loadFontAsync(font);

  let plan;
  try {
    plan = JSON.parse(message);
  } catch (error) {
    figma.notify("Paste the full approved-plan.json first", { error: true });
    return;
  }

  const frames = plan.screens.map((screen, index) => {
    const frame = figma.createFrame();
    frame.name = screen.id;
    frame.primaryAxisSizingMode = "FIXED";
    frame.resize(360, 800);
    frame.x = index * 400;
    frame.fills = [hexToPaint(plan.background)];

    frame.layoutMode = "VERTICAL";
    frame.resize(360, 800);
    frame.counterAxisAlignItems = "CENTER";
    frame.itemSpacing = 16;

    for (const element of screen.elements) {
      const { component, label } = element;
      let box, text;

      if (component === "Button") {
        box = createBox(
          `Button/${label}`,
          328,
          element.height,
          element.background,
        );
        text = createText(label, element.textColor, 14);
      } else if (component === "ScreenTitle") {
        box = createBox("Header", 360, 48, plan.layer);
        text = createText(label, plan.textColor, 20);
      } else {
        box = createBox("ListItem", 328, 64, plan.layer);
        text = createText(label, plan.textColor, 16);
      }

      box.appendChild(text);
      frame.appendChild(box);
    }

    return frame;
  });

  figma.viewport.scrollAndZoomIntoView(frames);
  figma.closePlugin(`Drew ${frames.length} screens`);
};
