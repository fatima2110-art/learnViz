-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Physics, Chapter 17 Seed
-- Electromagnetism  (Book Chapter 17 — Class 10 Physics, Part 3)
-- ----------------------------------------------------------------------------
-- SOURCE: Punjab Curriculum & Textbook Board "Physics 10" (National Curriculum
-- 2022/2026), Chapter 17 "Electromagnetism", pp. 126-137.
-- Safety model identical to the other Class-10 chapter seeds: NO DROP; DELETE
-- only this chapter (matched by title) within Class-10 Physics; Urdu NULL;
-- animation_type = 'physics'.
-- ============================================================================

DELETE FROM public.chapters
WHERE title = 'Electromagnetism'
  AND subject_id IN (
    SELECT id FROM public.subjects WHERE name = 'Physics' AND class_level = 10
  );

DO $$
DECLARE
  v_subject_id UUID;
  v_chapter_id UUID;
BEGIN
  SELECT id INTO v_subject_id
  FROM public.subjects WHERE name = 'Physics' AND class_level = 10 LIMIT 1;

  IF v_subject_id IS NULL THEN
    RAISE EXCEPTION 'Class 10 Physics subject not found. Run 08_seed_class10_subjects.sql first.';
  END IF;

  INSERT INTO public.chapters (subject_id, title, description, order_index, is_active)
  VALUES (
    v_subject_id,
    'Electromagnetism',
    'Magnetic effects of a steady current, the magnetic field around a straight current-carrying wire and the right-hand grip rule, the magnetic field of a solenoid and electromagnets, properties of magnetic field lines, forces between parallel current-carrying conductors, the force on a current-carrying conductor in a magnetic field (F = ILB sinθ, Fleming''s left-hand rule, the tesla), the turning effect on a current-carrying coil, the D.C. electric motor and split-ring commutator, uses of the magnetic effect of current in relays and loudspeakers, and the Earth''s magnetic field and its origin. (Book Chapter 17.)',
    8, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '17.1 Magnetic Field Due to Current in a Straight Wire', $md$
**Electromagnetism** is the branch of physics that deals with the interactions between electric and magnetic fields. It explains how electric charges produce electric fields, and how **moving charges** (an electric current) create **magnetic fields**.

The magnetic effects of a steady current can be demonstrated using a current-carrying conductor. **Hans Christian Oersted** stated that a steady electric current in a conductor generates a magnetic field **B** around it.

### Demonstration
Pass a current-carrying wire vertically through a horizontal cardboard sheet and connect it to a battery. When current flows, a magnetic field is produced around the wire. **Concentric circles** are formed by the magnetic field around the conductor. This can be observed by placing small compasses or sprinkling iron filings on the cardboard — the compass needles align themselves **tangentially** along the circular lines of force.

If the direction of the current is **reversed** (by switching the battery terminals), the compass needles and iron filings also **reverse** their alignment, indicating that the magnetic field direction depends on the current flow.

### Dot and cross convention
- A **dot (·)** represents current flowing **out** of the paper.
- A **cross (×)** indicates current going **into** the paper.

The magnetic field is **strongest near the conductor** and weakens with distance.
$md$, 'physics', 1, 60),

    (v_chapter_id, 'Direction of the Magnetic Field — Right-Hand Grip Rule', $md$
The direction of the magnetic field **B** around a current-carrying straight wire can be found using the **right-hand grip rule**.

> **Right-hand grip rule:** If you hold the wire in your right hand with your **thumb pointing in the direction of the current**, then your **fingers curl around the wire in the direction of the magnetic field**.

This simple method helps us quickly find the magnetic field direction around any straight current-carrying wire. The magnetic field forms **circular loops** around the wire, and its direction depends on the direction of the current. If the current changes direction, the direction of the magnetic field also changes.
$md$, 'physics', 2, 60),

    (v_chapter_id, 'Magnetic Field Due to Current in a Solenoid', $md$
A **solenoid** is a coil of wire wound in the shape of a cylinder that generates a magnetic field when current flows through it. The combined effect of all the loops of the solenoid makes the field **strong and uniform**, like a **bar magnet** with north and south poles. A solenoid acts as a magnet and can attract or repel a bar magnet. This temporary magnet, powered by electricity, is called an **electromagnet**.

### Right-hand rule for a solenoid
> If you grip the solenoid with your right hand such that the **curled fingers point in the direction of the conventional current**, then the **thumb will point towards the north pole** of the solenoid.

Electromagnets are useful in **motors, relays, and magnetic locks** because their magnetic strength can be controlled by adjusting the current.
$md$, 'physics', 3, 60),

    (v_chapter_id, 'Properties of Magnetic Field Lines', $md$
Magnetic field lines, just like electric field lines, are **imaginary**. They do not physically exist but are a way to visualize the magnetic field. These lines have important properties:

1. Magnetic field lines always start from the **north pole** and end at the **south pole**.
2. Magnetic field lines always form **closed loops**.
3. At any point, the **tangent** to a magnetic field line shows the direction of the magnetic field.
4. Magnetic field lines **never cross (intersect)** each other.
5. Where magnetic field lines are **closer together**, the magnetic field is **stronger**; where they are spread apart, the field is **weaker**.

Understanding these properties helps us visualize how magnetic fields behave around magnets, current-carrying wires, and in devices like motors and generators.
$md$, 'physics', 4, 60),

    (v_chapter_id, 'Forces on Parallel Current-Carrying Conductors', $md$
When two wires carry electric current, each creates a magnetic field around itself, and these fields interact.

### Currents in the same direction
When two wires carry current in the **same direction**, the magnetic fields between the two wires interact so that **opposite poles are near each other**, and the two wires **attract** each other. This happens because the magnetic fields support each other between the wires and pull them together.

### Currents in opposite directions
When the current in the two wires flows in **opposite directions**, their magnetic fields **oppose** each other between the wires, and the wires **repel** each other.

This important behaviour is the basic idea behind electromagnetic devices and technologies like electric motors and electromagnets.
$md$, 'physics', 5, 60),

    (v_chapter_id, '17.2 Force on a Current-Carrying Conductor in a Magnetic Field', $md$
An electric current generates a magnetic field, much like a permanent magnet does. Since a magnetic field exerts a force on a permanent magnet, a **current-carrying conductor** placed in a magnetic field also experiences a **force**.

When a wire carrying current is placed inside the magnetic field of a permanent magnet, the wire generates its own magnetic field, which interacts with the field of the magnet. As a result, a force acts on the wire, pushing it to one side. Reversing the current reverses the direction of the force.

**Michael Faraday** found that this force is always at **right angles** to both the direction of the magnetic field and the direction of the current. The force becomes stronger if:
1. The electric current *I* in the wire increases.
2. The magnetic field *B* becomes stronger.
3. The length *L* of the wire inside the magnetic field increases.

The magnitude of the force is:
`F = ILB sinθ`

### Fleming's left-hand rule
> Extend the **thumb, forefinger, and middle finger** of the left hand so that they are at right angles to one another. If the **forefinger** represents the **magnetic field** direction and the **middle finger** shows the **current** direction, then the **thumb** will point in the direction of the **force** acting on the conductor.

### The tesla (T)
The SI unit of magnetic field (magnetic flux density) is the **tesla (T)**.
> A magnetic field strength of one tesla causes a force of **1 N** on a **1 metre** length of wire carrying a current of **1 A** perpendicular to the magnetic field.

`1 T = 1 N A⁻¹ m⁻¹`
$md$, 'physics', 6, 60),

    (v_chapter_id, '17.3 Turning Effect on a Current-Carrying Coil', $md$
Imagine a rectangular coil **PQRS** carrying a current and placed in a magnetic field, positioned so that it is perpendicular to the field of a permanent magnet. When the ends of the coil are connected to a battery, current flows through the coil, and Fleming's left-hand rule can be applied to each side.

On side **PQ**, the force acts **outward**; on side **RS**, the force acts **inward**. This happens because the current flows in **opposite directions** on the two sides of the coil. As a result, two forces are produced that are **equal in magnitude but opposite in direction** — they form a **couple**. A couple produces a **rotational effect (torque)**, which causes the coil to start rotating.

> When a current-carrying coil is placed in a magnetic field, it experiences a couple of forces that makes the coil rotate. This is the working principle of **electric motors**.

The turning effect on the coil can be made **stronger** by:
1. Increasing the **number of turns** of the coil — more loops mean a stronger turning effect.
2. Increasing the **current** flowing through the coil — more current creates a stronger torque.
3. Increasing the **strength of the magnetic field** — a stronger magnet makes the coil rotate with more torque.
$md$, 'physics', 7, 60),

    (v_chapter_id, '17.4 Electric Motor', $md$
An **electric motor** is a device that converts **electrical energy into mechanical energy**. There are two types: **A.C. motors** and **D.C. motors**.

A **D.C. motor** operates using the interaction between a current-carrying coil (**armature**) and a magnetic field. When the coil is placed in a magnetic field, it experiences forces that cause it to rotate.

### The problem and the commutator
Without any external help, the coil would stop rotating after **90°**, as the forces acting on its sides (such as PQ and RS) push it into a **vertical position**, perpendicular to the field. At this point the net force becomes zero, preventing further rotation.

To keep the coil rotating, the **current direction must be reversed** just as the coil reaches the vertical position. This is achieved using a **split-ring commutator** — a metal ring divided into two halves, each connected to one end of the coil. **Carbon brushes** maintain contact with the commutator, allowing current to flow.

As the coil rotates, the commutator also rotates. When the coil reaches the vertical position, each half of the commutator switches brushes, **reversing the current direction**. As a result, the direction of the forces changes, allowing **continuous rotation** of the coil. The speed of the motor can be adjusted by controlling the current flowing through it.
$md$, 'physics', 8, 60),

    (v_chapter_id, '17.5 Use of Magnetic Effects of Current — Relay', $md$
The magnetic effects of electric current are used in modern technology. The principle of creating a magnetic field due to current flow in a wire is used in **relays** and **loudspeakers**, which rely on the interaction between electric currents and magnetic fields.

### Relay
A **relay** is an electrical device that uses magnetism to control another circuit. It acts like a bridge between the input and output circuits, allowing a **small current to control a larger current**. A mechanical relay consists of several important parts:

- **(a) Coil and Core:** A coil of wire wound around a magnetic core. When current passes through the coil, it creates a magnetic field — the key that makes the relay work.
- **(b) Armature:** A small movable piece inside the relay. When the coil becomes magnetised and demagnetised, it pulls the armature towards itself, helping to open or close the switch connected to the relay.
- **(c) Return Spring:** Connected to the armature, it brings the armature back to its original position when the current stops — acting like a reset button.
- **(d) Moving Contact:** Attached to the armature; when the armature moves due to magnetism, the moving contact joins or breaks the circuit, allowing or stopping the flow of current to a device (like a lamp). It also helps to open door locks and start motor cars and heavy machines.

### How a relay works
- **When the switch is OFF:** No current flows through the coil. The armature stays in its normal position, so the lamp's circuit remains open and the lamp does not glow.
- **When the switch is ON:** Current flows through the coil. The coil becomes magnetised and pulls the armature towards it. This closes the lamp's circuit and the lamp glows.
$md$, 'physics', 9, 60),

    (v_chapter_id, 'Loudspeaker', $md$
A **loudspeaker** uses the magnetic effects of current to convert an **electrical signal into sound**. It consists of a **coil** (attached to a **diaphragm**) which is placed in a permanent magnetic field.

When an **alternating current** (the audio signal) flows through the coil, it generates a **varying magnetic field** that interacts with the permanent magnetic field. This interaction generates a **force on the coil**, causing it to move **back and forth**. The movement of the coil vibrates the diaphragm, producing **sound waves** that correspond to the electrical signal.

Loudspeakers are used in audio systems, public address systems, and televisions.
$md$, 'physics', 10, 60),

    (v_chapter_id, '17.6 Earth''s Magnetic Field', $md$
The **Earth's magnetic field** acts like an invisible shield that surrounds the planet and stretches into space. It is similar to the field of a **bar magnet**, with a north and south pole, but unlike a regular magnet it constantly shifts and can even **flip** over time.

This magnetic field is essential because it protects the Earth from dangerous **solar winds and cosmic radiation** by pushing away harmful charged particles. It also helps with **navigation**, guiding both humans and animals like migratory birds and sea turtles, which can sense the Earth's magnetic direction.

### Origin of the Earth's Magnetic Field
The Earth acts like a giant magnet. Scientists believe this is because its **molten iron core** is constantly spinning, and the movement of charged particles creates a huge magnetic field. The field is thought to be generated by the movement of liquid metal in the core, a process known as the **dynamo effect**.

The core has two parts: a **solid inner core** and a **liquid outer core** made of molten iron and nickel. As the Earth spins, heat from the inner core causes the liquid metal to flow, creating electric currents. These currents produce magnetic fields, which combine and grow stronger due to the Earth's rotation. This process, called **magneto-hydrodynamics**, keeps the magnetic field active and forms the **magnetosphere** — a protective barrier that shields Earth from harmful solar wind and space radiation.
$md$, 'physics', 11, 60);

  RAISE NOTICE 'Inserted chapter % with 11 topics.', v_chapter_id;
END $$;

-- VERIFY: SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Electromagnetism' GROUP BY c.id, c.title;  -- expect 11
-- ============================================================================
