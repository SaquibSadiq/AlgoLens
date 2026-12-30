"use client";
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import hljs from "highlight.js";
import "highlight.js/styles/github-dark.css";
import { Toaster, toast } from "sonner";
import NeumorphicNav from "@/components/neumorphic-nav";
import { fluidSpring, snappyFluidSpring } from "@/lib/fluid-physics";

///////////////////////////////initialize all sorting algorithms for dropdown////////////////////
const searchingOptions = [
    "Linear Search",
    "Sentinel Linear Search",
    "Binary Search",
    "Meta Binary Search",
    "Ternary Search",
    "Jump Search",
    "Interpolation Search",
    "Exponential Search",
    "Fibonacci Search",
    "Ubiquitous Binary Search",
    "Two Pointers Technique",
];

/////////////////////////////////////speed declaration///////////////////////////////////////////
const speedOptions = [
    { label: "Slow", value: 2000 },
    { label: "Medium", value: 1000 },
    { label: "Fast", value: 500 },
    { label: "Instant", value: 0 },
];

///////////////////////////////////////interface for storing code///////////////////////////////////
interface CodeFiles {
    c: string | null;
    java: string | null;
    python: string | null;
    javascript: string | null;
    typescript: string | null;
    csharp: string | null;
    cplusplus: string | null;
    rust: string | null;
    ruby: string | null;
    lua: string | null;
}

export default function SearchingAlgorithms() {
    //////////////////////////////////////adding states for functionality///////////////////////////
    const [selectedAlgorithm, setSelectedAlgorithm] = useState("Linear Search");
    const [arrayInput, setArrayInput] = useState<string>("5 12 25 36 49 64 81");
    const [searchKey, setSearchKey] = useState<string>("36");
    const [array, setArray] = useState<number[]>([5, 12, 25, 36, 49, 64, 81]);
    const [originalArray, setOriginalArray] = useState<number[]>([5, 12, 25, 36, 49, 64, 81]);
    const [searching, setSearching] = useState(false);
    const [currentIndex, setCurrentIndex] = useState<number | null>(null);
    const [foundIndex, setFoundIndex] = useState<number | null>(null);
    const [stepCount, setStepCount] = useState(0);
    const [speed, setSpeed] = useState(speedOptions[1].value);
    const speedRef = useRef(speed);
    const [advantages, setAdvantages] = useState<string[]>([]);
    const [disadvantages, setDisadvantages] = useState<string[]>([]);
    const [algorithmImage, setAlgorithmImage] = useState<string | null>(null);
    const [codeFiles, setCodeFiles] = useState<CodeFiles>({
        c: null,
        java: null,
        python: null,
        javascript: null,
        typescript: null,
        csharp: null,
        cplusplus: null,
        rust: null,
        ruby: null,
        lua: null,
    });
    const [selectedLanguage, setSelectedLanguage] = useState<string>("");
    const codeBlockRef = useRef<HTMLPreElement | null>(null);
    const isPausedRef = useRef(false);
    const isStoppedRef = useRef(false);

    /////////////////////////////////adding states for each algorithm////////////////////////////////////
    const [linearSearchState, setLinearSearchState] = useState({ index: 0, stepCount: 0 });
    const [sentinelLinearSearchState, setSentinelLinearSearchState] = useState({ index: 0, stepCount: 0 });
    const [binarySearchState, setBinarySearchState] = useState({ low: 0, high: 0, stepCount: 0 });
    const [metaBinarySearchState, setMetaBinarySearchState] = useState({
        low: 0,
        high: 0,
        stepCount: 0,
    });
    const [ternarySearchState, setTernarySearchState] = useState({
        low: 0,
        high: 0,
        stepCount: 0,
    });
    const [jumpSearchState, setJumpSearchState] = useState({
        stepCount: 0,
        prev: 0,
        step: 0,
    });
    const [interpolationSearchState, setInterpolationSearchState] = useState({
        low: 0,
        high: 0,
        stepCount: 0,
    });
    const [exponentialSearchState, setExponentialSearchState] = useState({
        bound: 0,
        stepCount: 0,
    });
    const [fibonacciSearchState, setFibonacciSearchState] = useState({
        fibM2: 0, // (m-2)'th Fibonacci number
        fibM1: 1, // (m-1)'th Fibonacci number
        fibM: 1,  // m'th Fibonacci number
        offset: -1, // Offset for the current search range
        stepCount: 0,
    });
    // State for Ubiquitous Binary Search
    const [ubiquitousBinarySearchState, setUbiquitousBinarySearchState] = useState({
        low: 0,        // Lower bound of the search range
        high: 0,      // Upper bound of the search range
        stepCount: 0, // Step counter to track number of steps
    });
    // State for Two Pointers Technique
    const [twoPointersTechniqueState, setTwoPointersTechniqueState] = useState({
        left: 0,       // Left pointer
        right: 0,      // Right pointer
        stepCount: 0,  // Step counter to track number of steps
    });

    ///////////////////update speed as it changes//////////////
    useEffect(() => {
        speedRef.current = speed;
    }, [speed]);

    // Cleanup on unmount to cancel any running search
    useEffect(() => {
        return () => {
            isStoppedRef.current = true;
            setSearching(false);
        };
    }, []);

    ////////////////load the website with all the data required/////////////////
    useEffect(() => {
        const fetchAlgorithmData = async () => {
            try {
                const response = await fetch(
                    `/searching-algorithms/${selectedAlgorithm
                        .toLowerCase()
                        .replace(/\s+/g, "")}/info.json`
                );
                if (response.ok) {
                    const data = await response.json();
                    setAdvantages(data.advantages);
                    setDisadvantages(data.disadvantages);

                    const imageResponse = await fetch(
                        `/searching-algorithms/${selectedAlgorithm
                            .toLowerCase()
                            .replace(/\s+/g, "")}/${selectedAlgorithm
                                .toLowerCase()
                                .replace(/\s+/g, "")}.png`
                    );
                    if (imageResponse.ok) {
                        const imageBlob = await imageResponse.blob();
                        setAlgorithmImage(URL.createObjectURL(imageBlob));
                    }

                    const languages = [
                        "c",
                        "java",
                        "py",
                        "js",
                        "ts",
                        "cs",
                        "cpp",
                        "rs",
                        "rb",
                        "lua",
                    ];
                    const codeData: CodeFiles = {
                        c: null,
                        java: null,
                        python: null,
                        javascript: null,
                        typescript: null,
                        csharp: null,
                        cplusplus: null,
                        rust: null,
                        ruby: null,
                        lua: null,
                    };
                    for (const lang of languages) {
                        const codeResponse = await fetch(
                            `/searching-algorithms/${selectedAlgorithm
                                .toLowerCase()
                                .replace(/\s+/g, "")}/code.${lang}`
                        );
                        if (codeResponse.ok) {
                            const codeText = await codeResponse.text();
                            switch (lang) {
                                case "c":
                                    codeData.c = codeText;
                                    break;
                                case "java":
                                    codeData.java = codeText;
                                    break;
                                case "py":
                                    codeData.python = codeText;
                                    break;
                                case "js":
                                    codeData.javascript = codeText;
                                    break;
                                case "ts":
                                    codeData.typescript = codeText;
                                    break;
                                case "cs":
                                    codeData.csharp = codeText;
                                    break;
                                case "cpp":
                                    codeData.cplusplus = codeText;
                                    break;
                                case "rs":
                                    codeData.rust = codeText;
                                    break;
                                case "rb":
                                    codeData.ruby = codeText;
                                    break;
                                case "lua":
                                    codeData.lua = codeText;
                                    break;
                                default:
                                    break;
                            }
                        }
                    }
                    setCodeFiles(codeData);
                } else {
                    console.error("Failed to fetch algorithm info.json");
                }
            } catch (error) {
                console.error("Error fetching algorithm data:", error);
            }
        };

        fetchAlgorithmData();
    }, [selectedAlgorithm]);

    ////////////////////////load the code as language changes////////////////////////
    useEffect(() => {
        if (codeBlockRef.current) {
            // Unset 'data-highlighted' attribute if previously set
            if (codeBlockRef.current.getAttribute("data-highlighted") === "yes") {
                codeBlockRef.current.removeAttribute("data-highlighted");
            }

            // Apply new highlighting
            hljs.highlightElement(codeBlockRef.current);

            // Set 'data-highlighted' to mark it as highlighted
            codeBlockRef.current.setAttribute("data-highlighted", "yes");
        }
    }, [codeFiles, selectedLanguage]);

    // Function to copy code to clipboard
    const copyToClipboard = () => {
        const code = codeFiles[selectedLanguage as keyof CodeFiles]; // Get the code for the selected language
        if (code) {
            navigator.clipboard.writeText(code).then(() => {
                toast("Code copied to clipboard!");
            });
        }
    };

    // Handle language selection
    const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedLanguage(e.target.value);
    };


    const handleArrayInput = (input: string) => {
        const numbers = input.split(/\s+/)
          .filter(num => num.trim() !== "" && !isNaN(Number(num))) // Remove empty strings & invalid numbers
          .map(num => parseFloat(num.trim())) // Parse decimal and negative numbers
          .slice(0, 25); // Cap at 25 elements to avoid performance degradation
        setArray(numbers);
        setOriginalArray(numbers);
        setSearching(false);
        setCurrentIndex(null);
        setFoundIndex(null);
    };
    

    const handleSearchKeyInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchKey(e.target.value);
    };

    useEffect(() => {
        handleArrayInput(arrayInput); // Automatically update array when input changes
    }, [arrayInput]);

    const handleAlgorithmChange = (algo: string) => {
        stopSearching();
        setSelectedAlgorithm(algo);
    };

    const handleVisualizeSearching = () => {
        if (array.length === 0) {
            toast.error("Please provide at least one valid number in the array");
            return;
        }

        setStepCount(0);
        setLinearSearchState({ index: 0, stepCount: 0 });
        setSentinelLinearSearchState({ index: 0, stepCount: 0 });
        setBinarySearchState({ low: 0, high: 0, stepCount: 0 });
        setMetaBinarySearchState({
            low: 0,
            high: 0,
            stepCount: 0,
        });
        setTernarySearchState({
            low: 0,
            high: 0,
            stepCount: 0,
        });
        setJumpSearchState({
            stepCount: 0,
            prev: 0,
            step: 0,
        });
        setInterpolationSearchState({
            low: 0,
            high: 0,
            stepCount: 0,
        });
        setExponentialSearchState({
            bound: 0,
            stepCount: 0,
        });
        setFibonacciSearchState({
            fibM2: 0,
            fibM1: 1,
            fibM: 1,
            offset: -1,
            stepCount: 0,
        });
        setUbiquitousBinarySearchState({
            low: 0,
            high: 0,
            stepCount: 0,
        });
        setTwoPointersTechniqueState({
            left: 0,
            right: 0,
            stepCount: 0,
        });

        setFoundIndex(null);
        const parsedKey = parseFloat(searchKey);
        if (isNaN(parsedKey)) {
            toast.error("Please enter a valid number");
            return;
        }
        setSearching(true);
        isStoppedRef.current = false;
        isPausedRef.current = false;
    };

    const playSearching = () => {
        isPausedRef.current = false;
        if (isStoppedRef.current) {
            handleArrayInput(arrayInput);
            setSearching(true);
            isStoppedRef.current = false;
        } else if (!searching) {
            setSearching(true);
        }
    };

    const pauseSearching = () => {
        isPausedRef.current = true;
        setSearching(false);
    };

    const stopSearching = () => {
        isStoppedRef.current = true;
        setSearching(false);
        setArray(originalArray);
        setCurrentIndex(null);
        setFoundIndex(null);
    };

    //////////////////handle change of algorithm////////////////////
    useEffect(() => {
        const search = async () => {
            if (!searching || isStoppedRef.current || array.length === 0) return;

            const parsedKey = parseFloat(searchKey);
            if (isNaN(parsedKey)) {
                toast.error("Please enter a valid number for the search key");
                setSearching(false);
                return;
            }

            switch (selectedAlgorithm) {
                case "Linear Search":
                    await linearSearch(array, parsedKey);
                    break;
                case "Sentinel Linear Search":
                    await sentinelLinearSearch(array, parsedKey);
                    break;
                case "Binary Search":
                    await binarySearch(array, parsedKey);
                    break;
                case "Meta Binary Search":
                    await metaBinarySearch(array, parsedKey);
                    break;
                case "Ternary Search":
                    await ternarySearch(array, parsedKey);
                    break;
                case "Jump Search":
                    await jumpSearch(array, parsedKey);
                    break;
                case "Interpolation Search":
                    await interpolationSearch(array, parsedKey);
                    break;
                case "Exponential Search":
                    await exponentialSearch(array, parsedKey);
                    break;
                case "Fibonacci Search":
                    await fibonacciSearch(array, parsedKey);
                    break;
                case "Ubiquitous Binary Search":
                    await ubiquitousBinarySearch(array, parsedKey);
                    break;
                case "Two Pointers Technique":
                    await twoPointersTechnique(array, parsedKey);
                    break;
                default:
                    break;
            }
        };

        search();
    }, [searching, selectedAlgorithm]);

    //////////////////////////////////////// Linear Search //////////////////////////////////////////////
    const linearSearch = async (array: number[], key: number | null) => {
        if (key === null) return;

        let { index } = linearSearchState; // Destructure index from state

        while (index < array.length) {
            if (isPausedRef.current || isStoppedRef.current) {
                setLinearSearchState({ index, stepCount: linearSearchState.stepCount }); // Save state on pause
                return; // Exit if paused or stopped
            }

            setCurrentIndex(index); // Update the current index to visualize
            setStepCount((prevCount) => prevCount + 1); // Increment step count
            await delay(speedRef.current); // Wait based on the speed setting

            if (array[index] === key) {
                setFoundIndex(index); // If found, update found index
                break; // Exit loop if the key is found
            }

            index++; // Move to the next index
        }

        // Update state to indicate search completion
        setLinearSearchState({ index: 0, stepCount: 0 }); // Reset state
        setSearching(false); // Set searching to false after the search completes
    };

    //////////////////////////////////////// Sentinel Linear Search //////////////////////////////////////////////
    const sentinelLinearSearch = async (array: number[], key: number | null) => {
        if (key === null || array.length === 0) return;

        let { index } = sentinelLinearSearchState;

        // Add the sentinel at the end of the array
        const last = array[array.length - 1];
        array[array.length - 1] = key;

        while (index < array.length && array[index] !== key) {
            if (isPausedRef.current || isStoppedRef.current) {
                array[array.length - 1] = last; // Ensure array is restored on pause/stop
                setSentinelLinearSearchState({ index, stepCount: sentinelLinearSearchState.stepCount });
                return;
            }

            setCurrentIndex(index);
            setStepCount((prevCount) => prevCount + 1);
            await delay(speedRef.current);

            index++;
        }

        array[array.length - 1] = last; // Restore the last element

        // Check if the element was found
        if (index < array.length - 1 || last === key) {
            setFoundIndex(index < array.length ? index : array.length - 1);
        }

        setSentinelLinearSearchState({ index: 0, stepCount: 0 });
        setSearching(false);
    };

    //////////////////////////////////////// Binary Search //////////////////////////////////////////////
    const binarySearch = async (array: number[], key: number | null) => {
        if (key === null) return;

        let { low, high } = binarySearchState;
        low = 0;
        high = array.length - 1;

        while (low <= high) {
            if (isPausedRef.current || isStoppedRef.current) {
                setBinarySearchState({ low, high, stepCount: binarySearchState.stepCount });
                return;
            }

            const mid = Math.floor((low + high) / 2);
            setCurrentIndex(mid);
            setStepCount((prevCount) => prevCount + 1);
            await delay(speedRef.current);

            if (array[mid] === key) {
                setFoundIndex(mid);
                break;
            } else if (array[mid] < key) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }

        setBinarySearchState({ low: 0, high: array.length - 1, stepCount: 0 });
        setSearching(false);
    };

    //////////////////////////////////////// Meta Binary Search //////////////////////////////////////////////
    const metaBinarySearch = async (array: number[], key: number | null) => {
        if (key === null) return;

        let { low, high, stepCount } = metaBinarySearchState; // Destructure the state

        // Initialize low and high for the first run if not set yet
        if (low === 0 && high === 0) {
            low = 0;
            high = array.length - 1;
        }

        while (low <= high) {
            if (isPausedRef.current || isStoppedRef.current) {
                setMetaBinarySearchState({ low, high, stepCount }); // Save state on pause/stop
                return;
            }

            const mid = low + ((high - low) >> 1); // Bit-shift for dividing by 2 (optimized)
            setCurrentIndex(mid); // Visualize the current index
            setStepCount(stepCount + 1);
            await delay(speedRef.current); // Control the speed

            if (array[mid] === key) {
                setFoundIndex(mid);
                break;
            } else if (array[mid] < key) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }

            stepCount++;
        }

        // Reset state after search completes or if the element isn't found
        setMetaBinarySearchState({ low: 0, high: array.length - 1, stepCount: 0 });
        setSearching(false);
    };

    //////////////////////////////////////// Ternary Search //////////////////////////////////////////////
    const ternarySearch = async (array: number[], key: number | null) => {
        if (key === null) return;

        let { low, high, stepCount } = ternarySearchState; // Destructure the state

        // Initialize low and high for the first run if not set yet
        if (low === 0 && high === 0) {
            low = 0;
            high = array.length - 1;
        }

        while (low <= high) {
            if (isPausedRef.current || isStoppedRef.current) {
                setTernarySearchState({ low, high, stepCount }); // Save state on pause/stop
                return;
            }

            // Divide the array into three parts
            const mid1 = low + Math.floor((high - low) / 3);
            const mid2 = high - Math.floor((high - low) / 3);

            // Visualize mid1
            setCurrentIndex(mid1);
            setStepCount(stepCount + 1);
            await delay(speedRef.current);

            // Check if the key is at mid1
            if (array[mid1] === key) {
                setFoundIndex(mid1);
                break;
            }

            // Visualize mid2
            setCurrentIndex(mid2);
            setStepCount(stepCount + 1);
            await delay(speedRef.current);

            // Check if the key is at mid2
            if (array[mid2] === key) {
                setFoundIndex(mid2);
                break;
            }

            // If the key is smaller than mid1, search the left third
            if (key < array[mid1]) {
                high = mid1 - 1;
            }
            // If the key is greater than mid2, search the right third
            else if (key > array[mid2]) {
                low = mid2 + 1;
            }
            // Otherwise, search the middle third
            else {
                low = mid1 + 1;
                high = mid2 - 1;
            }

            stepCount++;
        }

        // Reset state after search completes or if the element isn't found
        setTernarySearchState({ low: 0, high: array.length - 1, stepCount: 0 });
        setSearching(false);
    };
    //////////////////////////////////////// Jump Search //////////////////////////////////////////////
    const jumpSearch = async (array: number[], key: number | null) => {
        if (key === null || array.length === 0) return;

        const length = array.length;
        const { stepCount, prev, step } = jumpSearchState;

        // Ensure step is at least 1 to avoid zero-jump infinite loops
        const jumpSize = Math.max(1, Math.floor(Math.sqrt(length)));
        let currentStep = step === 0 ? jumpSize : step;
        let currentPrev = prev;

        while (currentPrev < length) {
            if (isPausedRef.current || isStoppedRef.current) {
                setJumpSearchState({ stepCount, prev: currentPrev, step: currentStep });
                return;
            }

            const probeIndex = Math.min(currentStep, length) - 1;
            if (probeIndex >= 0 && probeIndex < length) {
                setCurrentIndex(probeIndex); // Visualize the current block's last element
                setStepCount(stepCount + 1);
                await delay(speedRef.current);

                if (array[probeIndex] >= key) {
                    // Perform linear search within the identified block
                    for (let i = currentPrev; i < Math.min(currentStep, length); i++) {
                        if (isPausedRef.current || isStoppedRef.current) {
                            setJumpSearchState({ stepCount, prev: currentPrev, step: currentStep });
                            return;
                        }

                        setCurrentIndex(i);
                        setStepCount(stepCount + 1);
                        await delay(speedRef.current);

                        if (array[i] === key) {
                            setFoundIndex(i);
                            break;
                        }
                    }
                    break;
                }
            }

            currentPrev = currentStep;
            currentStep += jumpSize;
        }

        // Reset state after search completes
        setJumpSearchState({ stepCount: 0, prev: 0, step: 0 });
        setSearching(false);
    };

    //////////////////////////////////////// Interpolation Search //////////////////////////////////////////////
    const interpolationSearch = async (array: number[], key: number | null) => {
        if (key === null || array.length === 0) return;

        let { low, high, stepCount } = interpolationSearchState;

        // Initialize low and high for the first run if not set yet
        if (low === 0 && high === 0) {
            low = 0;
            high = array.length - 1;
        }

        while (low <= high && key >= array[low] && key <= array[high]) {
            if (isPausedRef.current || isStoppedRef.current) {
                setInterpolationSearchState({ low, high, stepCount }); // Save state on pause/stop
                return;
            }

            // Guard against division by zero if all values in range are equal
            if (array[high] === array[low]) {
                if (array[low] === key) {
                    setFoundIndex(low);
                }
                break;
            }

            // Estimate the position using interpolation formula
            const pos: number = low + Math.floor(((high - low) / (array[high] - array[low])) * (key - array[low]));

            // Guard against out of bounds or NaN
            if (pos < 0 || pos >= array.length || isNaN(pos)) {
                break;
            }

            // Visualize the current position
            setCurrentIndex(pos);
            setStepCount(stepCount + 1);
            await delay(speedRef.current);

            if (array[pos] === key) {
                setFoundIndex(pos);
                break;
            }

            if (array[pos] < key) {
                low = pos + 1;
            } else {
                high = pos - 1;
            }

            stepCount++;
        }

        // Reset state after search completes
        setInterpolationSearchState({ low: 0, high: array.length - 1, stepCount: 0 });
        setSearching(false);
    };

    //////////////////////////////////////// Exponential Search //////////////////////////////////////////////
    const exponentialSearch = async (array: number[], key: number | null) => {
        if (key === null || array.length === 0) return;

        let { bound, stepCount } = exponentialSearchState; // Destructure state

        if (bound === 0) bound = 1; // Start with bound = 1 if not already set

        // Find the range by exponentially increasing the bound
        while (bound < array.length && array[bound] < key) {
            if (isPausedRef.current || isStoppedRef.current) {
                setExponentialSearchState({ bound, stepCount }); // Save state on pause/stop
                return;
            }

            setCurrentIndex(bound); // Visualize current bound
            setStepCount(stepCount + 1);
            await delay(speedRef.current);

            bound *= 2; // Double the bound
        }

        // Perform Binary Search in the found range
        let low = Math.floor(bound / 2);
        let high = Math.min(bound, array.length - 1);

        while (low <= high) {
            if (isPausedRef.current || isStoppedRef.current) {
                setExponentialSearchState({ bound, stepCount }); // Save state on pause/stop
                return;
            }

            const mid = low + Math.floor((high - low) / 2);
            setCurrentIndex(mid); // Visualize the current mid
            setStepCount(stepCount + 1);
            await delay(speedRef.current);

            if (array[mid] === key) {
                setFoundIndex(mid);
                break;
            } else if (array[mid] < key) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }

            stepCount++;
        }

        // Reset state after search completes
        setExponentialSearchState({ bound: 0, stepCount: 0 });
        setSearching(false);
    };

    //////////////////////////////////////// Fibonacci Search //////////////////////////////////////////////
    const fibonacciSearch = async (array: number[], key: number | null) => {
        if (key === null || array.length === 0) return;

        let { fibM2, fibM1, fibM, offset, stepCount } = fibonacciSearchState; // Destructure state

        // Initialize Fibonacci numbers if not already set
        if (fibM === 0) {
            fibM2 = 0; // (m-2)'th Fibonacci number
            fibM1 = 1; // (m-1)'th Fibonacci number
            fibM = fibM2 + fibM1; // m'th Fibonacci number
        }

        // Find the smallest Fibonacci number greater than or equal to array.length
        while (fibM < array.length) {
            if (isPausedRef.current || isStoppedRef.current) {
                setFibonacciSearchState({ fibM2, fibM1, fibM, offset, stepCount }); // Save state on pause/stop
                return;
            }

            fibM2 = fibM1;
            fibM1 = fibM;
            fibM = fibM2 + fibM1;
        }

        while (fibM > 1) {
            if (isPausedRef.current || isStoppedRef.current) {
                setFibonacciSearchState({ fibM2, fibM1, fibM, offset, stepCount }); // Save state on pause/stop
                return;
            }

            const i = Math.min(offset + fibM2, array.length - 1);
            setCurrentIndex(i); // Visualize the current index
            setStepCount(stepCount + 1);
            await delay(speedRef.current);

            if (array[i] === key) {
                setFoundIndex(i);
                break;
            } else if (array[i] < key) {
                fibM = fibM1;
                fibM1 = fibM2;
                fibM2 = fibM - fibM1;
                offset = i;
            } else {
                fibM = fibM2;
                fibM1 -= fibM2;
                fibM2 = fibM - fibM1;
            }

            stepCount++;
        }

        // Check if the last element is the key (guarded against out-of-bounds)
        if (fibM1 && offset + 1 < array.length && array[offset + 1] === key) {
            setFoundIndex(offset + 1);
        }

        // Reset state after search completes
        setFibonacciSearchState({
            fibM2: 0,
            fibM1: 1,
            fibM: 1,
            offset: -1,
            stepCount: 0,
        });
        setSearching(false);
    };
    //////////////////////////////////////// Ubiquitous Binary Search //////////////////////////////////////////////
    const ubiquitousBinarySearch = async (array: number[], key: number | null) => {
        if (key === null || array.length === 0) return;

        let { low, high, stepCount } = ubiquitousBinarySearchState;

        // Initialize low and high for the first run if not set yet
        if (low === 0 && high === 0) {
            low = 0;
            high = array.length - 1;
        }

        while (low <= high) {
            if (isPausedRef.current || isStoppedRef.current) {
                setUbiquitousBinarySearchState({ low, high, stepCount }); // Save state on pause/stop
                return;
            }

            const mid = Math.floor((low + high) / 2);
            setCurrentIndex(mid); // Highlight the mid index
            setStepCount(stepCount + 1);
            await delay(speedRef.current);

            if (array[mid] === key) {
                setFoundIndex(mid);
                break;
            } else if (array[mid] < key) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }

            stepCount++;
        }

        // Reset state after search completes
        setUbiquitousBinarySearchState({ low: 0, high: array.length - 1, stepCount: 0 });
        setSearching(false);
    };
    //////////////////////////////////////// Two Pointers Technique //////////////////////////////////////////////
    const twoPointersTechnique = async (array: number[], key: number | null) => {
        if (key === null || array.length === 0) return;

        let { left, right, stepCount } = twoPointersTechniqueState;

        // Initialize left and right pointers for the first run if not set yet
        if (left === 0 && right === 0) {
            left = 0;
            right = array.length - 1;
        }

        while (left <= right) {
            if (isPausedRef.current || isStoppedRef.current) {
                setTwoPointersTechniqueState({ left, right, stepCount }); // Save state on pause/stop
                return;
            }

            setCurrentIndex(left); // Highlight the left pointer
            setStepCount(stepCount + 1);
            await delay(speedRef.current);

            if (array[left] === key) {
                setFoundIndex(left);
                break;
            }

            setCurrentIndex(right); // Highlight the right pointer
            setStepCount(stepCount + 1);
            await delay(speedRef.current);

            if (array[right] === key) {
                setFoundIndex(right);
                break;
            }

            left++;
            right--;
            stepCount++;
        }

        // Reset state after search completes
        setTwoPointersTechniqueState({ left: 0, right: array.length - 1, stepCount: 0 });
        setSearching(false);
    };

    const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

    return (
        <div className="min-h-screen bg-[var(--neu-bg)] text-foreground flex flex-col">
            <NeumorphicNav
                currentTitle="Searching Visualizer"
                category="Algorithms"
                backHref="/get-started"
            />

            <div className="flex-1 flex flex-col lg:flex-row p-3 sm:p-6 gap-6 max-w-7xl mx-auto w-full">
                {/* Left Pane: Fixed Controller */}
                <motion.div
                    className="lg:w-80 w-full p-4 sm:p-6 neu-card rounded-2xl space-y-6 flex-shrink-0 h-fit"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={fluidSpring}
                >
                    <div className="border-b border-black/5 dark:border-white/5 pb-4">
                        <h2 className="text-xl font-bold text-foreground">
                            Search Setup
                        </h2>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            Select search strategy, delay, and target key
                        </p>
                    </div>

                    <div className="space-y-4">
                        {/* Algorithm Selection */}
                        <div>
                            <label className="block mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Algorithm:
                            </label>
                            <div className="neu-inset p-2 rounded-xl">
                                <select
                                    className="w-full p-2 neu-flat text-foreground rounded-lg font-medium text-sm focus:outline-none cursor-pointer"
                                    value={selectedAlgorithm}
                                    onChange={(e) => handleAlgorithmChange(e.target.value)}
                                >
                                    {searchingOptions.map((algorithm) => (
                                        <option key={algorithm} value={algorithm}>{algorithm}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Speed Selection */}
                        <div>
                            <label className="block mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Step Speed:
                            </label>
                            <div className="neu-inset p-2 rounded-xl">
                                <select
                                    className="w-full p-2 neu-flat text-foreground rounded-lg font-medium text-sm focus:outline-none cursor-pointer"
                                    value={speed}
                                    onChange={(e) => setSpeed(Number(e.target.value))}
                                >
                                    {speedOptions.map((option) => (
                                        <option key={option.label} value={option.value}>{option.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Algorithm Notes / Warnings */}
                        {(selectedAlgorithm === "Linear Search" && (
                            <p className="text-xs text-amber-500 neu-inset p-2.5 rounded-xl">
                                Note: Linear Search has O(n) complexity, best for small or unsorted inputs.
                            </p>
                        ))}
                        {(selectedAlgorithm === "Sentinel Linear Search" && (
                            <p className="text-xs text-amber-500 neu-inset p-2.5 rounded-xl">
                                Note: Sentinel avoids boundary checks by placing target at the end.
                            </p>
                        ))}
                        {(selectedAlgorithm === "Binary Search" && (
                            <p className="text-xs text-rose-500 neu-inset p-2.5 rounded-xl">
                                Note: Binary Search strictly requires a sorted dataset.
                            </p>
                        ))}
                        {(selectedAlgorithm === "Meta Binary Search" && (
                            <p className="text-xs text-rose-500 neu-inset p-2.5 rounded-xl">
                                Note: One-sided binary search operates using bitwise shifts on sorted data.
                            </p>
                        ))}
                        {(selectedAlgorithm === "Ternary Search" && (
                            <p className="text-xs text-rose-500 neu-inset p-2.5 rounded-xl">
                                Note: Ternary Search divides search interval into three parts on sorted data.
                            </p>
                        ))}
                        {(selectedAlgorithm === "Jump Search" && (
                            <p className="text-xs text-rose-500 neu-inset p-2.5 rounded-xl">
                                Note: Jump Search requires a sorted dataset, skipping √n elements.
                            </p>
                        ))}
                        {(selectedAlgorithm === "Interpolation Search" && (
                            <p className="text-xs text-rose-500 neu-inset p-2.5 rounded-xl">
                                Note: Requires uniformly distributed sorted numbers.
                            </p>
                        ))}
                        {(selectedAlgorithm === "Exponential Search" && (
                            <p className="text-xs text-rose-500 neu-inset p-2.5 rounded-xl">
                                Note: Designed for unbounded arrays; requires sorted data.
                            </p>
                        ))}
                        {(selectedAlgorithm === "Fibonacci Search" && (
                            <p className="text-xs text-rose-500 neu-inset p-2.5 rounded-xl">
                                Note: Divides arrays using Fibonacci numbers on sorted data.
                            </p>
                        ))}
                        {(selectedAlgorithm === "Ubiquitous Binary Search" && (
                            <p className="text-xs text-rose-500 neu-inset p-2.5 rounded-xl">
                                Note: Ubiquitous Binary Search requires sorted data.
                            </p>
                        ))}
                        {(selectedAlgorithm === "Two Pointers Technique" && (
                            <p className="text-xs text-amber-500 neu-inset p-2.5 rounded-xl">
                                Note: Two Pointers works optimally on sorted data or linked structures.
                            </p>
                        ))}

                        {/* Input Array */}
                        <div>
                            <label className="block mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Input Array:
                            </label>
                            <input
                                type="text"
                                value={arrayInput}
                                onChange={(e) => setArrayInput(e.target.value)}
                                placeholder="e.g. 5 12 25 36 49 64 81"
                                className="w-full neu-inset px-3.5 py-2.5 text-foreground placeholder:text-muted-foreground rounded-xl text-sm font-medium focus:outline-none"
                            />
                        </div>

                        {/* Search Key */}
                        <div>
                            <label className="block mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Search Target Key:
                            </label>
                            <input
                                type="text"
                                value={searchKey ?? ""}
                                onChange={handleSearchKeyInput}
                                placeholder="Enter value to find"
                                className="w-full neu-inset px-3.5 py-2.5 text-foreground placeholder:text-muted-foreground rounded-xl text-sm font-medium focus:outline-none"
                            />
                        </div>

                        {/* Action Buttons */}
                        <div className="pt-2 space-y-2.5">
                            <motion.button
                                onClick={handleVisualizeSearching}
                                disabled={searching}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.96 }}
                                transition={snappyFluidSpring}
                                className="w-full py-2.5 px-4 neu-button-accent font-bold rounded-xl cursor-pointer disabled:opacity-40"
                            >
                                Visualize Searching 🔍
                            </motion.button>
                            <motion.button
                                onClick={stopSearching}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.96 }}
                                transition={snappyFluidSpring}
                                className="w-full py-2.5 px-4 neu-button text-rose-500 font-bold rounded-xl cursor-pointer"
                            >
                                Stop
                            </motion.button>
                            <motion.button
                                onClick={isPausedRef.current ? playSearching : pauseSearching}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.96 }}
                                transition={snappyFluidSpring}
                                className="w-full py-2.5 px-4 neu-button text-amber-500 font-bold rounded-xl cursor-pointer"
                            >
                                {isPausedRef.current ? "Resume" : "Pause"}
                            </motion.button>
                        </div>
                    </div>
                </motion.div>

                {/* Right Pane: Visualization & Analysis */}
                <motion.div
                    className="flex-1 neu-card p-4 sm:p-8 rounded-2xl flex flex-col justify-start overflow-y-auto"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={fluidSpring}
                >
                    {array.length > 0 ? (
                        <div className="w-full space-y-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/5 dark:border-white/5 pb-4">
                                <div>
                                    <h2 className="text-xl sm:text-2xl font-black text-foreground">
                                        {selectedAlgorithm}
                                    </h2>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        Active probe index and discovery tracking
                                    </p>
                                </div>
                                <div className="neu-inset px-4 py-2 rounded-xl text-center self-start sm:self-auto">
                                    <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                                        Probe Steps
                                    </span>
                                    <span className="text-lg font-black text-[var(--accent-primary)]">
                                        {stepCount}
                                    </span>
                                </div>
                            </div>

                            {/* Array Cell Wells */}
                            <div>
                                <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold block mb-2">
                                    Array Search Track:
                                </span>
                                <div className="neu-inset p-3 sm:p-8 rounded-2xl flex flex-wrap gap-2 sm:gap-2.5 items-center justify-center min-h-[140px] overflow-x-auto">
                                    {array.map((num, index) => {
                                        const isCurrent = currentIndex === index;
                                        const isFound = foundIndex === index;

                                        let cellStyle = "neu-card text-foreground";
                                        if (isFound) {
                                            cellStyle = "bg-emerald-500 text-white shadow-lg shadow-emerald-500/50 ring-2 ring-emerald-300 scale-110 z-10";
                                        } else if (isCurrent) {
                                            cellStyle = "bg-[var(--accent-primary)] text-white shadow-lg shadow-[var(--accent-primary)]/40 scale-110 z-10";
                                        }

                                        return (
                                            <motion.div
                                                key={index}
                                                layout
                                                initial={{ opacity: 0, scale: 0.7 }}
                                                animate={{ opacity: 1, scale: isCurrent || isFound ? 1.15 : 1 }}
                                                transition={fluidSpring}
                                                className={`text-base sm:text-xl font-black px-4 py-3 rounded-xl relative flex items-center justify-center ${cellStyle}`}
                                            >
                                                {num}
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Advantages / Disadvantages */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="neu-inset p-5 rounded-2xl">
                                    <h3 className="text-sm font-bold text-emerald-500 dark:text-emerald-400 uppercase tracking-wider mb-2">
                                        Advantages
                                    </h3>
                                    <ul className="space-y-1.5 text-xs text-muted-foreground list-disc list-inside">
                                        {advantages.map((adv, index) => (
                                            <li key={index}>{adv}</li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="neu-inset p-5 rounded-2xl">
                                    <h3 className="text-sm font-bold text-rose-500 dark:text-rose-400 uppercase tracking-wider mb-2">
                                        Disadvantages
                                    </h3>
                                    <ul className="space-y-1.5 text-xs text-muted-foreground list-disc list-inside">
                                        {disadvantages.map((dis, index) => (
                                            <li key={index}>{dis}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            {algorithmImage && (
                                <div className="neu-inset p-4 rounded-2xl flex justify-center">
                                    <img
                                        src={algorithmImage}
                                        alt={`${selectedAlgorithm} Illustration`}
                                        className="max-h-72 object-contain rounded-xl"
                                    />
                                </div>
                            )}

                            {/* Source Code */}
                            <div className="border-t border-black/5 dark:border-white/5 pt-6 space-y-3">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <h3 className="text-lg font-bold text-foreground">
                                        Source Code Implementation
                                    </h3>
                                    <div className="neu-inset p-1.5 rounded-xl w-fit">
                                        <select
                                            id="languageSelect"
                                            value={selectedLanguage}
                                            onChange={handleLanguageChange}
                                            className="neu-flat px-3 py-1.5 rounded-lg text-xs font-semibold text-foreground focus:outline-none cursor-pointer"
                                        >
                                            <option value="">Select Language</option>
                                            <option value="c">C</option>
                                            <option value="cplusplus">C++</option>
                                            <option value="java">Java</option>
                                            <option value="python">Python</option>
                                            <option value="javascript">JavaScript</option>
                                            <option value="typescript">TypeScript</option>
                                            <option value="csharp">C#</option>
                                            <option value="rust">Rust</option>
                                            <option value="ruby">Ruby</option>
                                            <option value="lua">Lua</option>
                                        </select>
                                    </div>
                                </div>

                                {codeFiles[selectedLanguage as keyof CodeFiles] && (
                                    <div className="neu-inset p-4 rounded-2xl space-y-3">
                                        <pre className="p-4 rounded-xl overflow-x-auto bg-black/40 text-xs font-mono text-neutral-200">
                                            <code ref={codeBlockRef} className={`language-${selectedLanguage}`}>
                                                {codeFiles[selectedLanguage as keyof CodeFiles]}
                                            </code>
                                        </pre>
                                        <motion.button
                                            onClick={copyToClipboard}
                                            whileHover={{ scale: 1.03 }}
                                            whileTap={{ scale: 0.96 }}
                                            transition={snappyFluidSpring}
                                            className="neu-button-accent px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                                        >
                                            Copy Code
                                        </motion.button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                            <div className="neu-inset p-8 rounded-full mb-4 w-20 h-20 flex items-center justify-center text-3xl">
                                🔍
                            </div>
                            <h3 className="text-lg font-bold text-foreground">
                                Enter an array and search key above
                            </h3>
                            <p className="text-sm text-muted-foreground mt-1 max-w-sm">
                                Enter numbers such as <code className="neu-flat px-2 py-0.5 rounded text-xs">10 20 30 40 50</code> and pick a target value to explore step-by-step search mechanics.
                            </p>
                        </div>
                    )}
                </motion.div>
            </div>

            <Toaster
                position="bottom-right"
                richColors
            />
        </div>
    );
}