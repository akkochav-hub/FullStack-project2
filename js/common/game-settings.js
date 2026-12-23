// Shared helpers for game settings windows (used by catch-stars, slide-puzzle and minesweeper)

// True on phones and tablets: the main way to point is a finger
const IS_TOUCH = window.matchMedia("(pointer: coarse)").matches;

// Build one button per option inside boxId; call onSelect(key) when clicked
function buildChoices(boxId, options, labelOf, onSelect) {
  let box = document.getElementById(boxId);
  for (let key in options) {
    let button = document.createElement("button");
    button.type = "button";
    if (options[key].swatch) {
      let dot = document.createElement("span");
      dot.className = "color-swatch";
      dot.style.backgroundColor = options[key].swatch;
      button.appendChild(dot);
      button.appendChild(document.createTextNode(labelOf(options[key])));
    } else {
      button.textContent = labelOf(options[key]);
    }
    button.dataset.key = key;
    button.addEventListener("click", function () {
      onSelect(key);
      markSelected(box, key);
    });
    box.appendChild(button);
  }
}

// Highlight the button whose key matches selectedKey
function markSelected(box, selectedKey) {
  for (let button of box.children) {
    button.classList.toggle("selected", button.dataset.key === selectedKey);
  }
}
