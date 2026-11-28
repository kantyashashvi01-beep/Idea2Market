import re
from typing import Type, TypeVar, Literal
from pydantic import BaseModel
from app.schemas.pipeline_schemas import (
    ClarificationQuestionsOutput,
    ClarificationQuestionItem,
    RequirementsOutput,
    RequirementGeneratedItem,
    ArchitectureOutput,
    SubsystemGeneratedItem,
    InterfaceGeneratedItem,
    ProposedBOMOutput,
    ProposedBOMItem,
    RoadmapAndRisksOutput,
    RoadmapStageGeneratedItem,
    RiskGeneratedItem,
)

T = TypeVar("T", bound=BaseModel)


class FakeLLMClient:
    """
    Context-aware deterministic synthesizer returning schema-compliant hardware engineering models.
    Dynamically tailors outputs to the user's specific idea, domain, and component catalog.
    """

    def generate_json(
        self,
        *,
        system: str,
        user: str,
        schema: Type[T],
        model_role: Literal["strong", "fast"] = "fast",
    ) -> T:
        text = (user + " " + system).lower()

        is_drone = any(k in text for k in ["drone", "uav", "quadcopter", "hexacopter", "flight", "aerial", "fly"])
        is_solar = any(k in text for k in ["solar", "tracker", "photovoltaic", "pv", "sun", "azimuth", "energy"])
        is_water = any(k in text for k in ["water", "atm", "dispenser", "filtration", "flow", "purif", "tds", "ph", "pump"])

        # -------------------------------------------------------------
        # 1. Clarification Questions Output
        # -------------------------------------------------------------
        if schema is ClarificationQuestionsOutput:
            if is_drone:
                return ClarificationQuestionsOutput(
                    questions=[
                        ClarificationQuestionItem(
                            question="What is the target payload carrying capacity (e.g. 10L vs 16L spray tank or camera gimbal)?",
                            context_reason="Directly determines motor thrust-to-weight ratio, ESC current ratings, and carbon boom diameter.",
                        ),
                        ClarificationQuestionItem(
                            question="What is the required loaded flight endurance (e.g. 20 minutes vs 45 minutes)?",
                            context_reason="Dictates high-density solid-state LiPo battery capacity (mAh) and total take-off weight (MTOW).",
                        ),
                        ClarificationQuestionItem(
                            question="What navigation and terrain-following accuracy is required (meter-level GPS vs centimeter RTK)?",
                            context_reason="Crucial for selecting between low-cost GPS NEO-M8N and dual-frequency RTK GNSS modules.",
                        ),
                        ClarificationQuestionItem(
                            question="What wind resistance and environmental rating is required (e.g. 25 km/h gusts, IP54 dust/spray)?",
                            context_reason="Determines centrifugal spray nozzle droplet velocity and motor sealing enclosure requirements.",
                        ),
                    ]
                )  # type: ignore

            elif is_solar:
                return ClarificationQuestionsOutput(
                    questions=[
                        ClarificationQuestionItem(
                            question="What is the total solar panel array capacity and structural weight (e.g. 1kW vs 5kW)?",
                            context_reason="Determines linear actuator holding force (N), ball-screw stroke length, and pivot mast thickness.",
                        ),
                        ClarificationQuestionItem(
                            question="Is dual-axis tracking (elevation + azimuth) required, or single-axis (tilt only)?",
                            context_reason="Dictates whether 1 or 2 heavy-duty 12V linear actuators and H-Bridge drivers are needed.",
                        ),
                        ClarificationQuestionItem(
                            question="What maximum gale wind speed must the system survive in automatic stow mode (e.g. 80 km/h)?",
                            context_reason="Defines the anemometer trip threshold and self-locking worm gearbox gear ratios.",
                        ),
                        ClarificationQuestionItem(
                            question="What telemetry and remote monitoring is preferred (WiFi, 4G cellular, or LoRa)?",
                            context_reason="Determines the IoT gateway module selection on the tracking controller board.",
                        ),
                    ]
                )  # type: ignore

            elif is_water:
                return ClarificationQuestionsOutput(
                    questions=[
                        ClarificationQuestionItem(
                            question="What is the daily target dispensing volume (e.g. 500 litres vs 5,000 litres per day)?",
                            context_reason="Dictates the flow meter rating, pump duty cycle, and internal storage reservoir sizing.",
                        ),
                        ClarificationQuestionItem(
                            question="What water quality parameters must be monitored in real time (e.g. TDS, pH, turbidity)?",
                            context_reason="Determines analog sensor interface channels and calibration maintenance intervals.",
                        ),
                        ClarificationQuestionItem(
                            question="What user authentication method is required (RFID smartcard, coin, or offline keypad OTP)?",
                            context_reason="Directly affects controller firmware security architecture and card reader hardware.",
                        ),
                        ClarificationQuestionItem(
                            question="Is off-grid solar operation required with autonomous battery backup (e.g. 24 hours)?",
                            context_reason="Sizes the 12V/24V LiFePO4 battery pack and MPPT solar charge controller.",
                        ),
                    ]
                )  # type: ignore

            else:
                return ClarificationQuestionsOutput(
                    questions=[
                        ClarificationQuestionItem(
                            question="What is the primary operational environment and terrain (e.g. outdoor furrows, industrial factory, wet soil)?",
                            context_reason="Crucial for selecting wheel/chassis drive mechanism, motor torque, and ingress protection.",
                        ),
                        ClarificationQuestionItem(
                            question="What is the required continuous runtime between battery charges (e.g. 3 hours vs 8 hours)?",
                            context_reason="Determines battery chemistry (LiFePO4 vs Li-ion) and total amp-hour capacity.",
                        ),
                        ClarificationQuestionItem(
                            question="What key physical actuation or mechanical payload is being deployed (e.g. spraying, cutting, gripping)?",
                            context_reason="Directly dictates actuator selection, motor driver power stages, and structural frame sizing.",
                        ),
                        ClarificationQuestionItem(
                            question="What degree of autonomous decision-making or telemetry is needed (Edge AI, micro-controller, or manual)?",
                            context_reason="Guides the balance between low-cost microcontrollers and high-throughput edge compute SBCs.",
                        ),
                    ]
                )  # type: ignore

        # -------------------------------------------------------------
        # 2. Requirements Output
        # -------------------------------------------------------------
        if schema is RequirementsOutput:
            if is_drone:
                return RequirementsOutput(
                    problem_restatement="Commercial agro-operators need an autonomous, reliable multi-rotor aerial system capable of precision micro-spraying over crops without chemical drift or manual piloting errors.",
                    target_users="Agritech spray operators, large plantation managers, and agricultural drone service contractors.",
                    requirements=[
                        RequirementGeneratedItem(kind="functional", text="Execute autonomous waypoint spray missions with real-time ground station telemetry", priority="high"),
                        RequirementGeneratedItem(kind="functional", text="Modulate liquid spray rate dynamically proportional to ground flight speed", priority="high"),
                        RequirementGeneratedItem(kind="functional", text="Automated return-to-home fail-safe on low battery or communication link loss", priority="high"),
                        RequirementGeneratedItem(kind="constraint", text="Foldable airframe must fit within standard transport vehicle cargo footprint", priority="high"),
                        RequirementGeneratedItem(kind="constraint", text="Operational thermal tolerance between 10°C and 45°C under direct sunlight", priority="medium"),
                        RequirementGeneratedItem(kind="assumption", text="Missions executed in winds under 25 km/h with visual line-of-sight compliance", priority="low"),
                    ],
                )  # type: ignore

            elif is_solar:
                return RequirementsOutput(
                    problem_restatement="Distributed solar installations lose up to 40% of potential daily energy yield due to static panel orientation and lack of automated sun tracking.",
                    target_users="Commercial rooftop operators, solar agricultural pump owners, and utility-scale solar farms.",
                    requirements=[
                        RequirementGeneratedItem(kind="functional", text="Continuously align solar panel array within ±1.5 degrees of optimal solar vector", priority="high"),
                        RequirementGeneratedItem(kind="functional", text="Automated high-wind horizontal stow to prevent structural aerodynamic damage", priority="high"),
                        RequirementGeneratedItem(kind="functional", text="Log daily generation yield and transmit operational telemetry via IoT cloud", priority="medium"),
                        RequirementGeneratedItem(kind="constraint", text="Standby power consumption of tracking controller must not exceed 4 Watts", priority="high"),
                        RequirementGeneratedItem(kind="constraint", text="All outdoor electronics and actuators sealed to IP66 ingress protection", priority="high"),
                        RequirementGeneratedItem(kind="assumption", text="Array is mechanically balanced about the elevation pivot axis", priority="medium"),
                    ],
                )  # type: ignore

            elif is_water:
                return RequirementsOutput(
                    problem_restatement="Rural and peri-urban communities lack reliable, automated clean water dispensing kiosks with real-time quality verification and equitable metering.",
                    target_users="Panchayat water committees, rural community health centers, and public water utilities.",
                    requirements=[
                        RequirementGeneratedItem(kind="functional", text="Dispense accurate volume increments (e.g. 5L, 20L) upon contactless RFID card tap", priority="high"),
                        RequirementGeneratedItem(kind="functional", text="Continuously measure TDS, turbidity, and flow rate with automatic valve interlock", priority="high"),
                        RequirementGeneratedItem(kind="functional", text="Maintain local encrypted ledger supporting offline OTP dispensing during network outages", priority="high"),
                        RequirementGeneratedItem(kind="constraint", text="All wet parts and valves must be food-grade certified (SS304 or NSF food plastic)", priority="high"),
                        RequirementGeneratedItem(kind="constraint", text="Continuous 24-hour operation supported by 12V solar-battery subsystem", priority="medium"),
                        RequirementGeneratedItem(kind="assumption", text="Incoming water source delivers minimum 0.5 bar gravity or line pressure", priority="low"),
                    ],
                )  # type: ignore

            else:
                return RequirementsOutput(
                    problem_restatement="Operators and innovators require an affordable, robust hardware system designed for local operating conditions with high reliability and low maintenance.",
                    target_users="Field operators, enterprise facilities, and domain non-engineers deploying hardware solutions.",
                    requirements=[
                        RequirementGeneratedItem(kind="functional", text="Execute primary automated physical task with deterministic repeatable accuracy", priority="high"),
                        RequirementGeneratedItem(kind="functional", text="Monitor system telemetry and maintain hardware safety interlocks in real time", priority="high"),
                        RequirementGeneratedItem(kind="functional", text="Operate for full daily work shift on rechargeable battery power", priority="high"),
                        RequirementGeneratedItem(kind="constraint", text="Enclosure and mechanical components sealed against environmental dust and moisture", priority="high"),
                        RequirementGeneratedItem(kind="constraint", text="Constructed from readily available, verified Indian hardware supply-chain components", priority="medium"),
                        RequirementGeneratedItem(kind="assumption", text="Operated by trained personnel following standard operating safety procedures", priority="low"),
                    ],
                )  # type: ignore

        # -------------------------------------------------------------
        # 3. Architecture Output
        # -------------------------------------------------------------
        if schema is ArchitectureOutput:
            if is_drone:
                return ArchitectureOutput(
                    subsystems=[
                        SubsystemGeneratedItem(name="Airframe & Propulsion", purpose="Carbon-fiber folding multi-rotor frame with high-efficiency BLDC motors and carbon propellers", interfaces_with=["Flight Avionics", "Power System"]),
                        SubsystemGeneratedItem(name="Flight Avionics & Navigation", purpose="Dual IMU flight controller, RTK GNSS receiver, and downward obstacle ranging radar", interfaces_with=["Airframe & Propulsion", "Spray Payload"]),
                        SubsystemGeneratedItem(name="Spray Payload & Metering", purpose="16L quick-detach chemical tank, brushless pressure pump, and dual centrifugal atomizer nozzles", interfaces_with=["Flight Avionics & Navigation", "Power System"]),
                        SubsystemGeneratedItem(name="Power & Energy Distribution", purpose="Dual high-rate LiPo battery packs, power distribution board, and continuous telemetry monitoring", interfaces_with=["All Subsystems"]),
                    ],
                    interfaces=[
                        InterfaceGeneratedItem(from_subsystem="Power System", to_subsystem="Airframe & Propulsion", description="24V/48V high-current bus via XT90 spark-resistant connectors"),
                        InterfaceGeneratedItem(from_subsystem="Flight Avionics & Navigation", to_subsystem="Spray Payload & Metering", description="PWM flow-rate modulation signal dynamically linked to ground speed"),
                        InterfaceGeneratedItem(from_subsystem="Flight Avionics & Navigation", to_subsystem="Airframe & Propulsion", description="High-speed DShot600 electronic speed controller telemetry commands"),
                    ],
                )  # type: ignore

            elif is_solar:
                return ArchitectureOutput(
                    subsystems=[
                        SubsystemGeneratedItem(name="Structural Gimbal & Actuation", purpose="Galvanized steel dual-axis pivot mast with dual linear ball-screw actuators", interfaces_with=["Tracker Controller"]),
                        SubsystemGeneratedItem(name="Tracker Controller & Sensors", purpose="ESP32-WROOM-32D controller with four-quadrant optical sensor and astronomical RTC algorithm", interfaces_with=["Structural Gimbal & Actuation", "Telemetry & Cloud"]),
                        SubsystemGeneratedItem(name="Power Supply & Battery Backup", purpose="12V solar trickle charging system and LiFePO4 battery ensuring tracking autonomy", interfaces_with=["Tracker Controller & Sensors"]),
                        SubsystemGeneratedItem(name="Telemetry & Cloud Gateway", purpose="4G LTE cellular IoT node for remote generation logging and safety alarm dispatch", interfaces_with=["Tracker Controller & Sensors"]),
                    ],
                    interfaces=[
                        InterfaceGeneratedItem(from_subsystem="Tracker Controller & Sensors", to_subsystem="Structural Gimbal & Actuation", description="High-current H-Bridge polarity switching with physical limit switch interrupts"),
                        InterfaceGeneratedItem(from_subsystem="Power Supply & Battery Backup", to_subsystem="Tracker Controller & Sensors", description="Regulated 12V/5V DC fused bus with reverse-polarity protection"),
                    ],
                )  # type: ignore

            elif is_water:
                return ArchitectureOutput(
                    subsystems=[
                        SubsystemGeneratedItem(name="Dispensing & Metering Core", purpose="Food-grade stainless flow meter and solenoid pulse valve for measured water delivery", interfaces_with=["Main Controller"]),
                        SubsystemGeneratedItem(name="Quality Sensor Suite", purpose="Industrial TDS probe, pH electrode, and nephelometric turbidity monitoring chamber", interfaces_with=["Main Controller"]),
                        SubsystemGeneratedItem(name="Main Controller & User Interface", purpose="ESP32-S3 microcontroller, RFID contactless card reader, and outdoor OLED display", interfaces_with=["Dispensing & Metering Core", "Quality Sensor Suite"]),
                        SubsystemGeneratedItem(name="Power & Solar Management", purpose="12V solar charge controller, LiFePO4 battery pack, and AC grid battery backup", interfaces_with=["All Subsystems"]),
                    ],
                    interfaces=[
                        InterfaceGeneratedItem(from_subsystem="Quality Sensor Suite", to_subsystem="Dispensing & Metering Core", description="Hardware safety cut-off signal preventing valve opening during contamination"),
                        InterfaceGeneratedItem(from_subsystem="Main Controller & User Interface", to_subsystem="Dispensing & Metering Core", description="Optoisolated relay pulse output for calibrated volume delivery"),
                    ],
                )  # type: ignore

            else:
                return ArchitectureOutput(
                    subsystems=[
                        SubsystemGeneratedItem(name="Mechanical Platform & Chassis", purpose="Structural enclosure and mounting framework designed for operational loads", interfaces_with=["Actuation & Motion", "Power Subsystem"]),
                        SubsystemGeneratedItem(name="Core Controller & Processing", purpose="Microcontroller/SBC executing control loops, sensor fusion, and safety monitoring", interfaces_with=["Actuation & Motion", "Sensor Suite"]),
                        SubsystemGeneratedItem(name="Actuation & Motion Control", purpose="Precision motors, linear actuators, and drivers delivering physical motion", interfaces_with=["Core Controller & Processing"]),
                        SubsystemGeneratedItem(name="Power & Battery Management", purpose="Rechargeable battery pack, BMS protection, and regulated power distribution", interfaces_with=["All Subsystems"]),
                    ],
                    interfaces=[
                        InterfaceGeneratedItem(from_subsystem="Power & Battery Management", to_subsystem="Mechanical Platform & Chassis", description="Fused DC main power bus with master disconnect emergency stop"),
                        InterfaceGeneratedItem(from_subsystem="Core Controller & Processing", to_subsystem="Actuation & Motion Control", description="PWM/UART motor driver command signaling with optical isolation"),
                    ],
                )  # type: ignore

        # -------------------------------------------------------------
        # 4. Proposed BOM Output
        # -------------------------------------------------------------
        if schema is ProposedBOMOutput:
            cat_ids = [int(m) for m in re.findall(r"\[ID\s*:\s*(\d+)\]", user)]
            if not cat_ids:
                if is_drone:
                    cat_ids = [10, 4, 16, 21, 29, 39, 45, 57, 77, 85, 95]
                elif is_solar:
                    cat_ids = [3, 17, 18, 23, 29, 39, 45, 57, 77, 85]
                elif is_water:
                    cat_ids = [4, 15, 16, 29, 39, 45, 57, 77, 85, 95]
                else:
                    cat_ids = [1, 3, 11, 21, 29, 31, 37, 39, 45, 57, 77, 85]

            chosen_items = []
            for cid in cat_ids[:10]:
                chosen_items.append(
                    ProposedBOMItem(
                        component_id=cid,
                        quantity=2 if cid in [11, 17, 18, 57] else 1,
                        role_in_design=f"Verified hardware component (Catalogue ID {cid})",
                        confidence="high",
                    )
                )

            return ProposedBOMOutput(
                items=chosen_items,
                assumptions_note="All items selected strictly from verified Indian hardware catalogue.",
            )  # type: ignore

        # -------------------------------------------------------------
        # 5. Roadmap and Risks Output
        # -------------------------------------------------------------
        if schema is RoadmapAndRisksOutput:
            if is_drone:
                return RoadmapAndRisksOutput(
                    stages=[
                        RoadmapStageGeneratedItem(position=1, title="Phase 1: Propulsion & Thrust Characterization", deliverable="Motor-propeller dynamometer bench testing and flight avionics flashing", duration_note="3 weeks"),
                        RoadmapStageGeneratedItem(position=2, title="Phase 2: Tethered Hover & Fail-Safe Tuning", deliverable="Tethered stability tuning, GPS lock verification, and automatic return-to-home validation", duration_note="4 weeks"),
                        RoadmapStageGeneratedItem(position=3, title="Phase 3: Payload Spray Uniformity Testing", deliverable="Water sensitive paper trials measuring droplet distribution and drift in 15 km/h breeze", duration_note="4 weeks"),
                        RoadmapStageGeneratedItem(position=4, title="Phase 4: Field Pilot & DGCA Readiness Review", deliverable="Operational mission validation over agricultural fields and safety compliance documentation", duration_note="6 weeks"),
                    ],
                    risks=[
                        RiskGeneratedItem(title="High Wind Chemical Spray Drift", severity="high", reason="Wind gusts disperse fine chemical droplets beyond target boundaries. Mitigation: Dynamic droplet size control and weather interlock.", needs_expert=True),
                        RiskGeneratedItem(title="Motor Overheating During High Ambient Flight", severity="medium", reason="Sustained heavy payload flight in 42°C Indian heat can overheat motors. Mitigation: High-efficiency airflow cooling and thermal telemetry alerts.", needs_expert=True),
                        RiskGeneratedItem(title="GPS Multipath Occlusion Under Tree Canopies", severity="low", reason="Dense tree foliage degrades standard satellite lock. Mitigation: Optical flow and sonar altitude hold fallback.", needs_expert=False),
                    ],
                )  # type: ignore

            elif is_solar:
                return RoadmapAndRisksOutput(
                    stages=[
                        RoadmapStageGeneratedItem(position=1, title="Phase 1: Dual-Axis Gimbal Load Validation", deliverable="Actuator holding force and mechanical stress testing on test rig under simulated wind", duration_note="3 weeks"),
                        RoadmapStageGeneratedItem(position=2, title="Phase 2: Sun Position Algorithm & Sensor Bench Testing", deliverable="Astronomical calculation benchmarking on ESP32 paired with four-quadrant optical sensor", duration_note="3 weeks"),
                        RoadmapStageGeneratedItem(position=3, title="Phase 3: 30-Day Field Generation Comparison", deliverable="Comparative yield monitoring between dual-axis tracker and fixed south-facing array", duration_note="5 weeks"),
                    ],
                    risks=[
                        RiskGeneratedItem(title="Severe Gale Wind Buffet Mechanical Fatigue", severity="high", reason="High winds can strip linear actuator gears or bend pivot mounting brackets. Mitigation: Worm self-locking gearboxes and automated anemometer flat-stow mode.", needs_expert=True),
                        RiskGeneratedItem(title="Optical Sensor Soiling from Dust Storms", severity="medium", reason="Dust accumulation on photodiodes causes false azimuth readings. Mitigation: Astronomical RTC primary algorithm with optical bias correction.", needs_expert=False),
                    ],
                )  # type: ignore

            elif is_water:
                return RoadmapAndRisksOutput(
                    stages=[
                        RoadmapStageGeneratedItem(position=1, title="Phase 1: Flow Meter Calibration & Valve Response", deliverable="Bench calibration of stainless flow meter against standard 20L volume containers", duration_note="2 weeks"),
                        RoadmapStageGeneratedItem(position=2, title="Phase 2: Water Quality Sensor Calibration & Latch", deliverable="Laboratory calibration of TDS, pH, and turbidity sensors with automatic cut-off verification", duration_note="4 weeks"),
                        RoadmapStageGeneratedItem(position=3, title="Phase 3: Community Field Pilot Deployment", deliverable="Installation of 2 pilot kiosks with RFID smartcard dispensing and 4G cloud telemetry", duration_note="6 weeks"),
                    ],
                    risks=[
                        RiskGeneratedItem(title="Mineral Scaling on Sensor Electrodes", severity="medium", reason="Hard water minerals coat TDS and pH probe electrodes over time. Mitigation: Automated periodic reverse-polarity ultrasonic descaling.", needs_expert=True),
                        RiskGeneratedItem(title="Cellular Blackout in Remote Villages", severity="medium", reason="Unreliable 4G signal prevents cloud transaction clearance. Mitigation: Offline HMAC-SHA256 OTP cryptographic token validation in local flash.", needs_expert=False),
                    ],
                )  # type: ignore

            else:
                return RoadmapAndRisksOutput(
                    stages=[
                        RoadmapStageGeneratedItem(position=1, title="Phase 1: Proof of Concept Bench Testing", deliverable="Subsystem breadboarding, motor driver validation, and firmware control loops", duration_note="3 weeks"),
                        RoadmapStageGeneratedItem(position=2, title="Phase 2: Mechanical Integration & Enclosure Assembly", deliverable="Chassis assembly, harness routing, and initial manual teleoperation validation", duration_note="4 weeks"),
                        RoadmapStageGeneratedItem(position=3, title="Phase 3: Environmental & Continuous Runtime Testing", deliverable="Thermal endurance profiling, vibration stress verification, and battery cycle profiling", duration_note="4 weeks"),
                        RoadmapStageGeneratedItem(position=4, title="Phase 4: Pre-Production Pilot Batch & DFM Review", deliverable="Fabrication of pilot units for field trials and production tooling review", duration_note="6 weeks"),
                    ],
                    risks=[
                        RiskGeneratedItem(title="Vibration-Induced Electrical Connector Loosening", severity="medium", reason="Sustained physical vibration loosens consumer jumper wires. Mitigation: Automotive screw terminals and locking JST connectors.", needs_expert=True),
                        RiskGeneratedItem(title="Thermal Dissipation in Sealed IP65 Enclosure", severity="high", reason="Electronics enclosed in waterproof boxes overheat without proper conduction paths. Mitigation: Aluminum chassis heatsink coupling.", needs_expert=True),
                        RiskGeneratedItem(title="Battery Under-Voltage Degradation", severity="low", reason="Deep discharge damages battery cells. Mitigation: Hardware low-voltage disconnect relay controlled by BMS.", needs_expert=False),
                    ],
                )  # type: ignore

        raise ValueError(f"FakeLLMClient has no canned response for schema: {schema}")
