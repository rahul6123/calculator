const display = document.getElementById("display");
let currentInput = "";
let operator = "";
let previousInput = "";
let shouldResetDisplay = false;

// Initialize display
display.value = "";

function appendToDisplay(input) {
    // Handle operators
    if (['+', '-', '*', '/'].includes(input)) {
        handleOperator(input);
        return;
    }
    
    // Handle decimal point
    if (input === '.') {
        if (currentInput.includes('.')) return; // Prevent multiple decimals
        if (currentInput === "") currentInput = "0";
    }
    
    // Reset display if needed
    if (shouldResetDisplay) {
        currentInput = "";
        shouldResetDisplay = false;
    }
    
    // Limit input length
    if (currentInput.length >= 12) return;
    
    currentInput += input;
    updateDisplay();
}

function handleOperator(newOperator) {
    if (currentInput === "" && previousInput === "") return;
    
    if (previousInput !== "" && currentInput !== "" && operator !== "") {
        calculate();
    }
    
    if (currentInput !== "") {
        previousInput = currentInput;
        currentInput = "";
    }
    
    operator = newOperator;
    shouldResetDisplay = false;
}

function calculate() {
    if (previousInput === "" || operator === "") return;
    
    const prev = parseFloat(previousInput);
    const current = currentInput === "" ? prev : parseFloat(currentInput);
    
    if (isNaN(prev) || isNaN(current)) {
        displayError("Invalid input");
        return;
    }
    
    let result;
    
    try {
        switch (operator) {
            case '+':
                result = prev + current;
                break;
            case '-':
                result = prev - current;
                break;
            case '*':
                result = prev * current;
                break;
            case '/':
                if (current === 0) {
                    displayError("Cannot divide by zero");
                    return;
                }
                result = prev / current;
                break;
            default:
                return;
        }
        
        // Handle very large or very small numbers
        if (!isFinite(result)) {
            displayError("Result too large");
            return;
        }
        
        // Round to prevent floating point errors
        result = Math.round(result * 1000000000000) / 1000000000000;
        
        // Format result
        if (result.toString().length > 12) {
            if (Math.abs(result) >= 1e12 || (Math.abs(result) < 1e-6 && result !== 0)) {
                result = result.toExponential(6);
            } else {
                result = parseFloat(result.toPrecision(12));
            }
        }
        
        currentInput = result.toString();
        previousInput = "";
        operator = "";
        shouldResetDisplay = true;
        updateDisplay();
        
    } catch (error) {
        displayError("Error");
    }
}

function clearDisplay() {
    currentInput = "";
    previousInput = "";
    operator = "";
    shouldResetDisplay = false;
    display.value = "";
}

function deleteLast() {
    if (currentInput.length > 0) {
        currentInput = currentInput.slice(0, -1);
        updateDisplay();
    }
}

function updateDisplay() {
    display.value = currentInput || "0";
}

function displayError(message) {
    display.value = message;
    currentInput = "";
    previousInput = "";
    operator = "";
    shouldResetDisplay = true;
    
    // Clear error message after 2 seconds
    setTimeout(() => {
        if (display.value === message) {
            clearDisplay();
        }
    }, 2000);
}

// Keyboard support
document.addEventListener('keydown', function(event) {
    const key = event.key;
    
    // Prevent default behavior for calculator keys
    if ('0123456789+-*/.='.includes(key) || key === 'Enter' || key === 'Escape' || key === 'Backspace') {
        event.preventDefault();
    }
    
    // Handle number keys
    if ('0123456789'.includes(key)) {
        appendToDisplay(key);
    }
    
    // Handle operator keys
    else if (key === '+') {
        appendToDisplay('+');
    }
    else if (key === '-') {
        appendToDisplay('-');
    }
    else if (key === '*') {
        appendToDisplay('*');
    }
    else if (key === '/') {
        appendToDisplay('/');
    }
    
    // Handle decimal point
    else if (key === '.') {
        appendToDisplay('.');
    }
    
    // Handle equals/enter
    else if (key === '=' || key === 'Enter') {
        calculate();
    }
    
    // Handle clear
    else if (key === 'Escape') {
        clearDisplay();
    }
    
    // Handle backspace
    else if (key === 'Backspace') {
        deleteLast();
    }
});

// Add visual feedback for button presses
document.querySelectorAll('button').forEach(button => {
    button.addEventListener('mousedown', function() {
        this.style.transform = 'translateY(0)';
    });
    
    button.addEventListener('mouseup', function() {
        this.style.transform = '';
    });
    
    button.addEventListener('mouseleave', function() {
        this.style.transform = '';
    });
});

// Initialize display
updateDisplay();