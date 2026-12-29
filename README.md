# PCF Button

A reusable button control for model-driven Power Apps, built with the Power Apps component framework (PCF) and TypeScript.

App makers choose the text, style, size and icon in the form settings. When someone clicks the button, it raises an event, and the app decides what happens next.

![The button in six styles and three sizes, with icons and in its disabled state](images/pcf-button.png)

*The control running in a test page.*

## Properties

| Property | What it does | Values |
|---|---|---|
| `ButtonText` | Text on the button | Any text |
| `SecondaryText` | Second text the button can switch to | Any text |
| `ButtonType` | Colour style | `primary` (default), `secondary`, `success`, `warning`, `danger`, `info` |
| `ButtonSize` | Size | `small`, `medium` (default), `large` |
| `ButtonIcon` | Icon shown before the text | An emoji or HTML symbol |
| `IsDisabled` | Turns the button off | Yes or No (default) |

`DummyProperty` is the bound field the control needs to sit on a form. The control doesn't read it or write to it.

`ButtonIcon` can be shown as HTML, so only use values you trust.

## Click event

The control raises `OnClickEvent` when the button is clicked. Handle this event in your app to run your own action.

## Switching to the second text

The button listens for a browser `storage` event with the key `controlValueSet`:

- `"true"` shows `SecondaryText`
- any other value shows `ButtonText`

## Build it

You need [Node.js](https://nodejs.org/) and the [Power Platform CLI](https://aka.ms/PowerPlatformCLI).

```bash
npm install
npm run build
```

To try the control in a local test page:

```bash
npm start
```

To send it to a development environment, sign in with `pac auth create`, then run:

```bash
pac pcf push --publisher-prefix <your prefix>
```

## Credit and licence

The project setup started from [PowerDynCustomLabelPCF](https://github.com/davidmerdian/PowerDynCustomLabelPCF), an open-source label control by PowerDyn Solutions.

Licensed under the [GNU General Public License v3.0](LICENSE).
