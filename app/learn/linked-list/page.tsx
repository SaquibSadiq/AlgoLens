"use client";
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Toaster, toast } from "sonner";
import { FaArrowRight, FaArrowLeft} from "react-icons/fa";
import hljs from "highlight.js";
import "highlight.js/styles/github-dark.css";
import NeumorphicNav from "@/components/neumorphic-nav";
import { fluidSpring, snappyFluidSpring } from "@/lib/fluid-physics";

const linkedListOptions = [
    "Singly Linked List",
    "Doubly Linked List",
    "Circular Singly Linked List",
    "Circular Doubly Linked List"
];

interface Node {
    value: number;
    next?: Node;
    prev?: Node;
}

export default function LinkedListVisualization() {
    const [linkedList, setLinkedList] = useState<Node | null>(null);
    const [inputValue, setInputValue] = useState<string>("");
    const [indexValue, setIndexValue] = useState<number | string>("");
    const [searchValue, setSearchValue] = useState<number | string>("");
    const [operationMessage, setOperationMessage] = useState<string>("");
    const [selectedDataStructure, setSelectedDataStructure] = useState("Singly Linked List");
    const [advantages, setAdvantages] = useState<string[]>([]);
    const [disadvantages, setDisadvantages] = useState<string[]>([]);
    const [codeFiles, setCodeFiles] = useState<{ [key: string]: string | null }>({});
    const [selectedLanguage, setSelectedLanguage] = useState<string>("");
    const codeBlockRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        const fetchDSData = async () => {
            try {
                const response = await fetch(`/linkedlist/${selectedDataStructure.toLowerCase().replace(/\s+/g, "")}/info.json`);
                if (response.ok) {
                    const data = await response.json();
                    setAdvantages(data.advantages);
                    setDisadvantages(data.disadvantages);
                    const languages = ["c", "java", "py", "js", "ts", "cs", "cpp", "rs", "rb", "lua"];
                    const codeData: { [key: string]: string | null } = {};
                    for (const lang of languages) {
                        const codeResponse = await fetch(`/linkedlist/${selectedDataStructure.toLowerCase().replace(/\s+/g, "")}/code.${lang}`);
                        if (codeResponse.ok) {
                            codeData[lang] = await codeResponse.text();
                        }
                    }
                    setCodeFiles(codeData);
                } else {
                    console.error("Failed to fetch linked list info.json");
                }
            } catch (error) {
                console.error("Error fetching linked list data:", error);
            }
        };

        fetchDSData();
    }, [selectedDataStructure]);

    useEffect(() => {
        if (codeBlockRef.current) {
            hljs.highlightElement(codeBlockRef.current);
        }
    }, [codeFiles, selectedLanguage]);

    const copyToClipboard = () => {
        const code = codeFiles[selectedLanguage as keyof typeof codeFiles];
        if (code) {
            navigator.clipboard.writeText(code).then(() => {
                toast("Code copied to clipboard!");
            });
        }
    };

    const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedLanguage(e.target.value);
    };

    const countNodes = (): number => {
        let count = 0;
        let curr: Node | null = linkedList;
        while (curr && count < 50) {
            count++;
            curr = curr.next ?? null;
        }
        return count;
    };

    const insertNode = (position: "beginning" | "end" | "index", index?: number) => {
        if (!inputValue.trim()) {
            toast.error("Please enter a value to insert");
            return;
        }
        const val = parseFloat(inputValue);
        if (isNaN(val)) {
            toast.error("Please enter a valid number");
            return;
        }

        if (countNodes() >= 25) {
            toast.error("Linked list limit reached (max 25 nodes)");
            return;
        }

        const newNode: Node = { value: val };
        if (!linkedList) {
            setLinkedList(newNode);
        } else {
            if (position === "beginning") {
                newNode.next = linkedList;
                if (selectedDataStructure.includes("Doubly")) {
                    linkedList.prev = newNode;
                }
                setLinkedList(newNode);
            } else if (position === "end") {
                let current: Node = linkedList;
                let steps = 0;
                while (current.next && steps < 50) {
                    current = current.next;
                    steps++;
                }
                current.next = newNode;
                if (selectedDataStructure.includes("Doubly")) {
                    newNode.prev = current;
                }
            } else if (position === "index" && index !== undefined) {
                const targetIdx = Math.max(0, isNaN(index) ? 0 : Math.floor(index));
                if (targetIdx === 0) {
                    newNode.next = linkedList;
                    if (selectedDataStructure.includes("Doubly")) {
                        linkedList.prev = newNode;
                    }
                    setLinkedList(newNode);
                } else {
                    let current: Node = linkedList;
                    let currentIndex = 0;
                    while (current.next && currentIndex < targetIdx - 1 && currentIndex < 50) {
                        current = current.next;
                        currentIndex++;
                    }
                    newNode.next = current.next;
                    if (selectedDataStructure.includes("Doubly") && current.next) {
                        current.next.prev = newNode;
                    }
                    current.next = newNode;
                    if (selectedDataStructure.includes("Doubly")) {
                        newNode.prev = current;
                    }
                }
            }
        }
        setOperationMessage(`Inserted: ${val}`);
        toast.success(`Inserted ${val}`);
        setInputValue("");
    };

    const deleteNode = (position: "beginning" | "end" | "index", index?: number) => {
        if (!linkedList) {
            toast.info("Linked list is already empty");
            return;
        }
        if (position === "beginning") {
            setOperationMessage(`Deleted: ${linkedList.value}`);
            toast.info(`Deleted ${linkedList.value}`);
            const nextNode = linkedList.next || null;
            if (nextNode && selectedDataStructure.includes("Doubly")) {
                nextNode.prev = undefined;
            }
            setLinkedList(nextNode);
        } else if (position === "end") {
            let current = linkedList;
            if (!current.next) {
                setOperationMessage(`Deleted: ${current.value}`);
                toast.info(`Deleted ${current.value}`);
                setLinkedList(null);
            } else {
                let steps = 0;
                while (current.next && current.next.next && steps < 50) {
                    current = current.next;
                    steps++;
                }
                setOperationMessage(`Deleted: ${current.next?.value}`);
                toast.info(`Deleted ${current.next?.value}`);
                current.next = undefined;
            }
        } else if (position === "index" && index !== undefined) {
            const targetIdx = Math.max(0, isNaN(index) ? 0 : Math.floor(index));
            if (targetIdx === 0) {
                deleteNode("beginning");
            } else {
                let current: Node = linkedList;
                let currentIndex = 0;
                while (current.next && currentIndex < targetIdx - 1 && currentIndex < 50) {
                    current = current.next;
                    currentIndex++;
                }
                if (current.next) {
                    setOperationMessage(`Deleted: ${current.next.value}`);
                    toast.info(`Deleted ${current.next.value}`);
                    current.next = current.next.next;
                    if (selectedDataStructure.includes("Doubly") && current.next) {
                        current.next.prev = current;
                    }
                } else {
                    setOperationMessage(`Index ${targetIdx} out of bounds`);
                    toast.error(`Index ${targetIdx} out of bounds`);
                }
            }
        }
    };

    const searchNode = () => {
        if (!searchValue.toString().trim()) {
            toast.error("Please enter a search value");
            return;
        }
        const valueToSearch = parseFloat(searchValue as string);
        if (isNaN(valueToSearch)) {
            toast.error("Please enter a valid numeric value");
            return;
        }
        let current: Node | null = linkedList;
        let hops = 0;
        while (current && hops < 50) {
            if (current.value === valueToSearch) {
                setOperationMessage(`Found: ${valueToSearch} at hop ${hops}`);
                toast.success(`Found ${valueToSearch}`);
                return;
            }
            current = current.next ?? null;
            hops++;
        }
        setOperationMessage(`Value ${valueToSearch} not found`);
        toast.error(`Value ${valueToSearch} not found`);
    };

    return (
        <div className="min-h-screen bg-[var(--neu-bg)] text-foreground flex flex-col">
            <NeumorphicNav
                currentTitle="Linked List Visualizer"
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
                            Pointer Operations
                        </h2>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            Mutate node chains and pointer topologies
                        </p>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Linked List Type:
                            </label>
                            <div className="neu-inset p-2 rounded-xl">
                                <select
                                    className="w-full p-2 neu-flat text-foreground rounded-lg font-medium text-sm focus:outline-none cursor-pointer"
                                    value={selectedDataStructure}
                                    onChange={(e) => setSelectedDataStructure(e.target.value)}
                                >
                                    {linkedListOptions.map((type) => (
                                        <option key={type} value={type}>{type}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Input Node Value:
                            </label>
                            <input
                                type="text"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                placeholder="e.g. 42"
                                className="w-full neu-inset px-3.5 py-2.5 text-foreground placeholder:text-muted-foreground rounded-xl text-sm font-medium focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Target Index:
                            </label>
                            <input
                                type="number"
                                value={indexValue}
                                onChange={(e) => setIndexValue(e.target.value)}
                                placeholder="Index (0-based)"
                                className="w-full neu-inset px-3.5 py-2.5 text-foreground placeholder:text-muted-foreground rounded-xl text-sm font-medium focus:outline-none"
                            />
                        </div>

                        {/* Insertion Buttons */}
                        <div className="pt-1 space-y-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-500 block">
                                Insertions
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                                <motion.button
                                    onClick={() => insertNode("beginning")}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={snappyFluidSpring}
                                    className="py-2 px-3 neu-button-accent text-xs font-bold rounded-xl cursor-pointer"
                                >
                                    + At Head
                                </motion.button>
                                <motion.button
                                    onClick={() => insertNode("end")}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={snappyFluidSpring}
                                    className="py-2 px-3 neu-button-accent text-xs font-bold rounded-xl cursor-pointer"
                                >
                                    + At Tail
                                </motion.button>
                            </div>
                            <motion.button
                                onClick={() => insertNode("index", parseInt(indexValue as string))}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.96 }}
                                transition={snappyFluidSpring}
                                className="w-full py-2 px-3 neu-button text-xs font-bold rounded-xl cursor-pointer"
                            >
                                + Insert at Specific Index
                            </motion.button>
                        </div>

                        {/* Deletion Buttons */}
                        <div className="pt-2 space-y-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-500 block">
                                Deletions
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                                <motion.button
                                    onClick={() => deleteNode("beginning")}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={snappyFluidSpring}
                                    className="py-2 px-3 neu-button text-rose-500 text-xs font-bold rounded-xl cursor-pointer"
                                >
                                    - Delete Head
                                </motion.button>
                                <motion.button
                                    onClick={() => deleteNode("end")}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={snappyFluidSpring}
                                    className="py-2 px-3 neu-button text-rose-500 text-xs font-bold rounded-xl cursor-pointer"
                                >
                                    - Delete Tail
                                </motion.button>
                            </div>
                            <motion.button
                                onClick={() => deleteNode("index", parseInt(indexValue as string))}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.96 }}
                                transition={snappyFluidSpring}
                                className="w-full py-2 px-3 neu-button text-rose-500 text-xs font-bold rounded-xl cursor-pointer"
                            >
                                - Delete at Specific Index
                            </motion.button>
                        </div>

                        {/* Search Node */}
                        <div className="pt-2 space-y-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-500 block">
                                Search Value
                            </span>
                            <div className="flex gap-2">
                                <input
                                    type="number"
                                    value={searchValue}
                                    onChange={(e) => setSearchValue(e.target.value)}
                                    placeholder="Search value"
                                    className="flex-1 neu-inset px-3 py-2 text-foreground placeholder:text-muted-foreground rounded-xl text-xs font-medium focus:outline-none"
                                />
                                <motion.button
                                    onClick={searchNode}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={snappyFluidSpring}
                                    className="py-2 px-3.5 neu-button text-amber-500 text-xs font-bold rounded-xl cursor-pointer"
                                >
                                    Search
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
                                {selectedDataStructure}
                            </h2>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                Memory node segments linked via pointer references
                            </p>
                        </div>
                        {operationMessage && (
                            <div className="neu-inset px-4 py-2 rounded-xl text-xs font-mono font-bold text-[var(--accent-primary)] self-start sm:self-auto">
                                {operationMessage}
                            </div>
                        )}
                    </div>

                    {/* Interactive Node Chain */}
                    <div>
                        <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold block mb-2">
                            Pointer Chain Layout:
                        </span>
                        <div className="neu-inset p-4 sm:p-8 rounded-2xl flex items-center justify-start sm:justify-center min-h-[160px] overflow-x-auto w-full">
                            {linkedList ? (
                                <div className="flex items-center gap-3">
                                    {(() => {
                                        const nodes = [];
                                        let current: Node | null = linkedList;
                                        let idx = 0;
                                        while (current && idx < 25) {
                                            nodes.push(
                                                <motion.div
                                                    key={`node-${idx}-${current.value}`}
                                                    layout
                                                    initial={{ opacity: 0, scale: 0.6, y: -20 }}
                                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                                    exit={{ opacity: 0, scale: 0.6, y: 20 }}
                                                    transition={fluidSpring}
                                                    className="neu-card px-4 py-3 rounded-2xl flex flex-col items-center gap-1 border border-[var(--accent-primary)]/30 min-w-[70px] shadow-md"
                                                >
                                                    <span className="text-[10px] text-muted-foreground uppercase font-mono">
                                                        [{idx}]
                                                    </span>
                                                    <span className="text-xl font-black text-foreground">
                                                        {current.value}
                                                    </span>
                                                    <span className="text-[9px] text-[var(--accent-primary)] font-mono font-bold">
                                                        {current.next ? "ptr ->" : "null"}
                                                    </span>
                                                </motion.div>
                                            );
                                            if (current.next) {
                                                nodes.push(
                                                    <motion.div
                                                        key={`arrow-${idx}`}
                                                        layout
                                                        initial={{ opacity: 0, scale: 0.5 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        transition={snappyFluidSpring}
                                                        className="text-[var(--accent-primary)] flex items-center gap-1 px-1"
                                                    >
                                                        {selectedDataStructure.includes("Doubly") ? (
                                                            <>
                                                                <FaArrowLeft className="w-3.5 h-3.5 opacity-60" />
                                                                <FaArrowRight className="w-3.5 h-3.5" />
                                                            </>
                                                        ) : (
                                                            <FaArrowRight className="w-4 h-4" />
                                                        )}
                                                    </motion.div>
                                                );
                                                current = current.next;
                                                idx++;
                                            } else {
                                                current = null;
                                            }
                                        }
                                        return nodes;
                                    })()}
                                </div>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={fluidSpring}
                                    className="neu-flat px-6 py-4 rounded-2xl text-muted-foreground font-medium text-center"
                                >
                                    Linked list is currently empty. Use the controls on the left to insert nodes.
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
                                    <option value="cpp">C++</option>
                                    <option value="java">Java</option>
                                    <option value="py">Python</option>
                                    <option value="js">JavaScript</option>
                                    <option value="ts">TypeScript</option>
                                    <option value="cs">C#</option>
                                    <option value="rs">Rust</option>
                                    <option value="rb">Ruby</option>
                                    <option value="lua">Lua</option>
                                </select>
                            </div>
                        </div>

                        {codeFiles[selectedLanguage as keyof typeof codeFiles] && (
                            <div className="neu-inset p-4 rounded-2xl space-y-3">
                                <pre className="p-4 rounded-xl overflow-x-auto bg-black/40 text-xs font-mono text-neutral-200">
                                    <code ref={codeBlockRef} className={`language-${selectedLanguage}`}>
                                        {codeFiles[selectedLanguage as keyof typeof codeFiles]}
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