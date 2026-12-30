"use client";
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Toaster, toast } from "sonner";
import { FaArrowUp, FaArrowDown, FaEye, FaTrash, FaInfoCircle, FaSearch } from "react-icons/fa";
import hljs from "highlight.js";
import "highlight.js/styles/github-dark.css";
import NeumorphicNav from "@/components/neumorphic-nav";
import { fluidSpring, snappyFluidSpring } from "@/lib/fluid-physics";

const queueOptions = [
    "Simple Queue",
    "Parallel Queue",
    "Circular Queue",
    "Double Ended Queue",
    "Double Ended Priority Queue",
    "Input Resisted Queue",
    "Multi Queue",
    "Output Restricted Queue",
    "Priority Queue",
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

export default function QueueVisualization() {
    const [queueInput, setQueueInput] = useState<string>("");
    const [queue, setQueue] = useState<number[]>([]);
    const [searchValue, setSearchValue] = useState<number | string>("");
    const [operationMessage, setOperationMessage] = useState<string>("");

    const [selectedDataStructure, setSelectedDataStructure] = useState("Simple Queue");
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
    const codeBlockRef = useRef<HTMLElement | null>(null);

    ////////////////load the website with all the data required/////////////////
    useEffect(() => {
        const fetchDSData = async () => {
            try {
                const response = await fetch(
                    `/queue/${selectedDataStructure
                        .toLowerCase()
                        .replace(/\s+/g, "")}/info.json`
                );
                if (response.ok) {
                    const data = await response.json();
                    setAdvantages(data.advantages);
                    setDisadvantages(data.disadvantages);

                    const imageResponse = await fetch(
                        `/queue/${selectedDataStructure
                            .toLowerCase()
                            .replace(/\s+/g, "")}/${selectedDataStructure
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
                            `/queue/${selectedDataStructure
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

        fetchDSData();
    }, [selectedDataStructure]);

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

    const performOperation = (operation: string) => {
        switch (operation) {
            case "Enqueue":
                if (queueInput.trim()) {
                    const numbersToEnqueue = queueInput
                        .split(/\s+/)
                        .map((num) => parseFloat(num.trim()))
                        .filter((num) => !isNaN(num));

                    if (numbersToEnqueue.length === 0) {
                        toast.error("Please enter valid numeric values");
                        break;
                    }
                    if (queue.length + numbersToEnqueue.length > 25) {
                        toast.error("Queue capacity reached (max 25 elements)");
                        break;
                    }

                    const newQueue = [...queue, ...numbersToEnqueue];
                    setQueue(newQueue);
                    setOperationMessage(`Enqueued: ${numbersToEnqueue.join(", ")}`);
                    toast.success(`Enqueued ${numbersToEnqueue.length} item(s)`);
                    setQueueInput("");
                } else {
                    toast.error("Please enter a value to enqueue");
                }
                break;

            case "Dequeue":
                if (queue.length > 0) {
                    const dequeuedValue = queue[0];
                    const newQueue = queue.slice(1);
                    setQueue(newQueue);
                    setOperationMessage(`Dequeued: ${dequeuedValue}`);
                    toast.info(`Dequeued ${dequeuedValue}`);
                } else {
                    setOperationMessage("Queue is empty");
                    toast.error("Queue is underflowed (empty)");
                }
                break;

            case "Peek":
                if (queue.length > 0) {
                    const frontValue = queue[0];
                    setOperationMessage(`Front value is: ${frontValue}`);
                    toast.info(`Front value: ${frontValue}`);
                } else {
                    setOperationMessage("Queue is empty");
                    toast.error("Queue is empty");
                }
                break;

            case "Clear":
                setQueue([]);
                setOperationMessage("Queue cleared");
                toast.info("Queue cleared");
                break;

            case "IsEmpty":
                setOperationMessage(queue.length === 0 ? "Queue is empty" : "Queue is not empty");
                toast.info(queue.length === 0 ? "Queue is empty (size: 0)" : `Queue is occupied (${queue.length} elements)`);
                break;

            case "Size":
                setOperationMessage(`Queue size is: ${queue.length}`);
                toast.info(`Queue size: ${queue.length}`);
                break;

            case "Contains":
                if (!searchValue.toString().trim()) {
                    toast.error("Please enter a search value");
                    break;
                }
                const numToSearch = parseFloat(searchValue.toString());
                if (isNaN(numToSearch)) {
                    toast.error("Please enter a valid numeric value");
                    break;
                }
                const found = queue.includes(numToSearch);
                setOperationMessage(found ? `Queue contains: ${numToSearch}` : `Queue does not contain: ${numToSearch}`);
                if (found) {
                    toast.success(`Found ${numToSearch}`);
                } else {
                    toast.error(`Value ${numToSearch} not found`);
                }
                break;

            default:
                break;
        }
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchValue(e.target.value);
    };

    return (
        <div className="min-h-screen bg-[var(--neu-bg)] text-foreground flex flex-col">
            <NeumorphicNav
                currentTitle="Queue FIFO Visualizer"
                category="Data Structures"
                backHref="/get-started"
            />

            <div className="flex-1 flex flex-col lg:flex-row p-3 sm:p-6 gap-6 max-w-7xl mx-auto w-full">
                {/* Left Pane: Operations Console */}
                <motion.div
                    className="lg:w-80 w-full p-4 sm:p-6 neu-card rounded-2xl space-y-6 flex-shrink-0 h-fit"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={fluidSpring}
                >
                    <div className="border-b border-black/5 dark:border-white/5 pb-4">
                        <h2 className="text-xl font-bold text-foreground">
                            Queue Operations
                        </h2>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            FIFO enqueue, dequeue, peek, and capacity
                        </p>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Queue Type:
                            </label>
                            <div className="neu-inset p-2 rounded-xl">
                                <select
                                    className="w-full p-2 neu-flat text-foreground rounded-lg font-medium text-sm focus:outline-none cursor-pointer"
                                    value={selectedDataStructure}
                                    onChange={(e) => setSelectedDataStructure(e.target.value)}
                                >
                                    {queueOptions.map((type) => (
                                        <option key={type} value={type}>{type}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Enqueue Input Value(s):
                            </label>
                            <input
                                type="text"
                                value={queueInput}
                                onChange={(e) => setQueueInput(e.target.value)}
                                placeholder="e.g. 10 25 40"
                                className="w-full neu-inset px-3.5 py-2.5 text-foreground placeholder:text-muted-foreground rounded-xl text-sm font-medium focus:outline-none"
                            />
                        </div>

                        <div className="pt-2 space-y-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                                Queue Commands
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                                <motion.button
                                    onClick={() => performOperation("Enqueue")}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={snappyFluidSpring}
                                    className="py-2.5 px-3 neu-button-accent text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1.5"
                                >
                                    <FaArrowUp className="w-3 h-3" /> Enqueue
                                </motion.button>
                                <motion.button
                                    onClick={() => performOperation("Dequeue")}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={snappyFluidSpring}
                                    className="py-2.5 px-3 neu-button text-rose-500 text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1.5"
                                >
                                    <FaArrowDown className="w-3 h-3" /> Dequeue
                                </motion.button>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <motion.button
                                    onClick={() => performOperation("Peek")}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={snappyFluidSpring}
                                    className="py-2 px-3 neu-button text-sky-500 text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1.5"
                                >
                                    <FaEye className="w-3 h-3" /> Peek
                                </motion.button>
                                <motion.button
                                    onClick={() => performOperation("Clear")}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={snappyFluidSpring}
                                    className="py-2 px-3 neu-button text-muted-foreground text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1.5"
                                >
                                    <FaTrash className="w-3 h-3" /> Clear
                                </motion.button>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <motion.button
                                    onClick={() => performOperation("IsEmpty")}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={snappyFluidSpring}
                                    className="py-2 px-3 neu-button text-amber-500 text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1.5"
                                >
                                    <FaInfoCircle className="w-3 h-3" /> IsEmpty
                                </motion.button>
                                <motion.button
                                    onClick={() => performOperation("Size")}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={snappyFluidSpring}
                                    className="py-2 px-3 neu-button text-emerald-500 text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1.5"
                                >
                                    <FaInfoCircle className="w-3 h-3" /> Size
                                </motion.button>
                            </div>
                        </div>

                        <div className="pt-2 space-y-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                                Find Value
                            </span>
                            <div className="flex gap-2">
                                <input
                                    type="number"
                                    value={searchValue}
                                    onChange={handleSearchChange}
                                    placeholder="Search value"
                                    className="flex-1 neu-inset px-3 py-2 text-foreground placeholder:text-muted-foreground rounded-xl text-xs font-medium focus:outline-none"
                                />
                                <motion.button
                                    onClick={() => performOperation("Contains")}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={snappyFluidSpring}
                                    className="py-2 px-3.5 neu-button text-amber-500 text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1"
                                >
                                    <FaSearch className="w-3 h-3" /> Find
                                </motion.button>
                            </div>
                        </div>
                    </div>
                </motion.div>
                {/* Right Pane: Visualizer Canvas */}
                <motion.div
                    className="flex-1 neu-card p-4 sm:p-8 rounded-2xl flex flex-col justify-start overflow-y-auto space-y-6"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={fluidSpring}
                >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/5 dark:border-white/5 pb-4">
                        <div>
                            <h2 className="text-xl sm:text-2xl font-black text-foreground">
                                {selectedDataStructure} Pipeline
                            </h2>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                First-In First-Out (FIFO) buffer with dynamic Front and Rear markers
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="neu-inset px-3.5 py-1.5 rounded-xl text-center">
                                <span className="text-[10px] uppercase font-bold text-muted-foreground block">Length</span>
                                <span className="text-sm font-black text-[var(--accent-primary)]">{queue.length}</span>
                            </div>
                            {operationMessage && (
                                <div className="neu-inset px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold text-foreground">
                                    {operationMessage}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Interactive Queue Visualization */}
                    <div>
                        <div className="flex items-center justify-between text-xs text-muted-foreground font-semibold mb-2 px-1">
                            <span>← FRONT (Deq head)</span>
                            <span>REAR (Enq tail) →</span>
                        </div>
                        <div className="neu-inset p-4 sm:p-8 rounded-2xl flex items-center justify-start sm:justify-center min-h-[160px] overflow-x-auto gap-3 w-full">
                            {queue.length > 0 ? (
                                queue.map((num, index) => {
                                    const isFront = index === 0;
                                    const isRear = index === queue.length - 1;

                                    let cardClass = "neu-card text-foreground";
                                    if (isFront && isRear) {
                                        cardClass = "bg-[var(--accent-primary)] text-white shadow-lg shadow-[var(--accent-primary)]/40 scale-105";
                                    } else if (isFront) {
                                        cardClass = "bg-sky-500 text-white shadow-md shadow-sky-500/40 scale-105";
                                    } else if (isRear) {
                                        cardClass = "bg-amber-500 text-white shadow-md shadow-amber-500/40 scale-105";
                                    }

                                    return (
                                        <motion.div
                                            key={`${num}-${index}`}
                                            layout
                                            initial={{ opacity: 0, scale: 0.6, x: 20 }}
                                            animate={{ opacity: 1, scale: 1, x: 0 }}
                                            exit={{ opacity: 0, scale: 0.6, x: -20 }}
                                            transition={fluidSpring}
                                            className={`px-5 py-4 rounded-2xl flex flex-col items-center gap-1 min-w-[70px] relative font-black text-xl ${cardClass}`}
                                        >
                                            <span className="text-[10px] uppercase font-mono tracking-wider opacity-80">
                                                {isFront && isRear ? "F & R" : isFront ? "FRONT" : isRear ? "REAR" : `[${index}]`}
                                            </span>
                                            <span>{num}</span>
                                        </motion.div>
                                    );
                                })
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={fluidSpring}
                                    className="neu-flat px-6 py-4 rounded-2xl text-muted-foreground font-medium text-center"
                                >
                                    Queue buffer is currently empty. Use &quot;Enqueue&quot; to insert elements.
                                </motion.div>
                            )}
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

                    {/* Illustration Image */}
                    {algorithmImage && (
                        <div className="neu-inset p-4 rounded-2xl flex justify-center">
                            <img
                                src={algorithmImage}
                                alt={`${selectedDataStructure} Illustration`}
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
                </motion.div>
            </div>

            <Toaster position="bottom-right" richColors />
        </div>
    );
}


