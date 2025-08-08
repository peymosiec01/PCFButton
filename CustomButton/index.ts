import {IInputs, IOutputs} from "./generated/ManifestTypes";

export class CustomButton implements ComponentFramework.StandardControl<IInputs, IOutputs> {

	// Private variables
	private _buttonElement: HTMLButtonElement;
	private _container: HTMLDivElement;
	private _context: ComponentFramework.Context<IInputs>;
	private _notifyOutputChanged: () => void;

	// Text state management
	private _isShowingSecondary = false;
	private _currentDisplayText = "";

	// Event handlers
	private _buttonClickHandler: EventListenerOrEventListenerObject;

	public init(
		context: ComponentFramework.Context<IInputs>, 
		notifyOutputChanged: () => void, 
		state: ComponentFramework.Dictionary, 
		container: HTMLDivElement
	): void {
		// Store references
		this._context = context;
		this._container = container;
		this._notifyOutputChanged = notifyOutputChanged;
		
		// if (state && state.isShowingSecondary !== undefined) {
		// 	this._isShowingSecondary = state.isShowingSecondary as boolean;
		// } else {
		// 	this._isShowingSecondary = this._context.parameters.UseSecondaryText?.raw || false;
		// }

		// Create button element
		this._buttonElement = document.createElement("button");
		this._buttonElement.type = "button";
		this._buttonElement.className = "custom-pcf-button";

		// Bind event handler
		this._buttonClickHandler = this.onButtonClick.bind(this);
		this._buttonElement.addEventListener("click", this._buttonClickHandler);

		// Add button to container
		this._container.appendChild(this._buttonElement);

		// Initial render - this will set _currentDisplayText properly
		this.updateButtonAppearance();
		
		// Force initial output update
		this._notifyOutputChanged();

		window.addEventListener("storage", (e: StorageEvent) => {
			if (e.key === "controlValueSet") {
				const value = e.newValue;
				sessionStorage.removeItem("controlValueSet");
				
				this._isShowingSecondary = value === "true" ? true : false;
				this.updateButtonAppearance();
				this._notifyOutputChanged();
			}
		});
	}

	public updateView(context: ComponentFramework.Context<IInputs>): void {
		this._context = context;
		
		// const useSecondaryFromProperty = this._context.parameters.UseSecondaryText?.raw || false;
		// this._isShowingSecondary = useSecondaryFromProperty !== this._isShowingSecondary ? useSecondaryFromProperty : this._isShowingSecondary;

		this.updateButtonAppearance();
		this._notifyOutputChanged();

	}

	private updateButtonAppearance(): void {
		if (!this._buttonElement) return;

		// Get properties with defaults
		const primaryText = this._context.parameters.ButtonText?.raw || "Primary Text";
		const secondaryText = this._context.parameters.SecondaryText?.raw || "Secondary Text";
		const buttonType = this._context.parameters.ButtonType?.raw || "primary";
		const buttonSize = this._context.parameters.ButtonSize?.raw || "medium";
		const buttonIcon = this._context.parameters.ButtonIcon?.raw || "";
		const isDisabled = this._context.parameters.IsDisabled?.raw || false;

		// Determine which text to display - THIS IS CRITICAL FOR OUTPUT PROPERTIES
		this._currentDisplayText = this._isShowingSecondary ? secondaryText : primaryText;

		// Update button text and icon
		this.updateButtonContent(this._currentDisplayText, buttonIcon);

		// Update button classes
		this.updateButtonClasses(buttonType, buttonSize);

		// Update disabled state
		this._buttonElement.disabled = isDisabled;

		// Add visual indicator for secondary state
		if (this._isShowingSecondary) {
			this._buttonElement.classList.add("showing-secondary");
		} else {
			this._buttonElement.classList.remove("showing-secondary");
		}

		// Debug logging to verify state
		console.log("Button state updated:", {
			isShowingSecondary: this._isShowingSecondary,
			currentDisplayText: this._currentDisplayText,
			primaryText: primaryText,
			secondaryText: secondaryText
		});
	}

	private updateButtonContent(text: string, icon: string): void {
		this._buttonElement.innerHTML = "";

		// Add icon if specified
		if (icon && icon.trim() !== "") {
			const iconElement = document.createElement("span");
			iconElement.className = "button-icon";
			
			// Support both emoji and text icons
			if (this.isEmoji(icon)) {
				iconElement.textContent = icon;
			} else {
				// For text-based icons or symbols
				iconElement.innerHTML = icon;
			}
			
			this._buttonElement.appendChild(iconElement);
		}

		// Add text
		const textElement = document.createElement("span");
		textElement.className = "button-text";
		textElement.textContent = text;
		this._buttonElement.appendChild(textElement);
	}

	private updateButtonClasses(type: string, size: string): void {
		// Reset classes but preserve state classes
		const hasSecondaryClass = this._buttonElement.classList.contains("showing-secondary");
		const hasClickedClass = this._buttonElement.classList.contains("btn-clicked");
		
		this._buttonElement.className = "custom-pcf-button";

		// Add type class
		this._buttonElement.classList.add(`btn-${type}`);

		// Add size class
		this._buttonElement.classList.add(`btn-${size}`);

		// Restore state classes
		if (hasSecondaryClass) {
			this._buttonElement.classList.add("showing-secondary");
		}
		if (hasClickedClass) {
			this._buttonElement.classList.add("btn-clicked");
		}
	}

	private isEmoji(str: string): boolean {
		const emojiRegex = /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/u;
		return emojiRegex.test(str);
	}

	// Public method to switch to primary text
	public showPrimaryText(): void {
		if (this._isShowingSecondary) {
			this._isShowingSecondary = false;
			this.updateButtonAppearance();
			this._notifyOutputChanged();
		}
	}

	// Public method to switch to secondary text
	public showSecondaryText(): void {
		if (!this._isShowingSecondary) {
			this._isShowingSecondary = true;
			this.updateButtonAppearance();
			this._notifyOutputChanged();
		}
	}

	// Public method to toggle between texts
	public toggleText(): void {
		this._isShowingSecondary = !this._isShowingSecondary;
		this.updateButtonAppearance();
		this._notifyOutputChanged();
	}

	private onButtonClick(event: Event): void {
		event.preventDefault();
		event.stopPropagation();

		this.addClickAnimation();

		try {
			// Toggle text on click
			// this.toggleText();

			// Trigger the event
			this._context.events?.OnClickEvent?.();

		} catch (error) {
			console.error("Error raising custom event:", error);
		}
	}

	private addClickAnimation(): void {
		this._buttonElement.classList.add("btn-clicked");
		setTimeout(() => {
			if (this._buttonElement) {
				this._buttonElement.classList.remove("btn-clicked");
			}
		}, 150);
	}

	public getOutputs(): IOutputs {
		// Always return the current state - this should be called after updateButtonAppearance()
		const outputs = {
			CurrentDisplayText: this._currentDisplayText,
			IsShowingSecondary: this._isShowingSecondary
		};
		
		// Debug logging
		console.log("getOutputs() called:", outputs);
		
		return outputs;
	}

	public getState(): ComponentFramework.Dictionary {
		return {
			isShowingSecondary: this._isShowingSecondary
		};
	}

	public destroy(): void {
		if (this._buttonElement && this._buttonClickHandler) {
			this._buttonElement.removeEventListener("click", this._buttonClickHandler);
		}
	}
}