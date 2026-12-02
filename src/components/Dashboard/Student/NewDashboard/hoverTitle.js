// Hover text only when the element's text is cut with "...": sets title to the full text, else clears it
const hoverTitle = (event, text) => {
  const element = event.currentTarget;
  let isCut = element.scrollWidth > element.clientWidth;
  if (element.tagName === "SELECT") {
    // A dropdown does not report its text width, so the selected text is measured
    const style = window.getComputedStyle(element);
    const context = document.createElement("canvas").getContext("2d");
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const space =
      element.clientWidth -
      parseFloat(style.paddingLeft) -
      parseFloat(style.paddingRight);
    isCut = context.measureText(text).width > space;
  }
  element.title = isCut ? text : "";
};

export default hoverTitle;
