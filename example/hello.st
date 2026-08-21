PROGRAM PLC_PRG
VAR
    iCount : INT := 0;
    xEnable : BOOL := FALSE;
    tDelay : TIME := T#1S;
    rValue : REAL := 0.0;
    sName : STRING := 'hello';
END_VAR

VAR CONSTANT
    cMax : INT := 10;
END_VAR

(* TODO: replace with production logic *)
IF xEnable THEN
    FOR iCount := 1 TO cMax DO
        rValue := rValue + INT_TO_REAL(iCount);
    END_FOR;
ELSIF tDelay > T#0S THEN
    xEnable := TRUE;
ELSE
    RETURN;
END_IF;

CASE iCount OF
    0: sName := 'idle';
    1..5: sName := 'run';
ELSE
    sName := 'done';
END_CASE;
END_PROGRAM

FUNCTION AddInt : INT
VAR_INPUT
    a : INT;
    b : INT;
END_VAR
    AddInt := a + b;
END_FUNCTION

FUNCTION_BLOCK FB_Counter
VAR_INPUT
    xReset : BOOL;
END_VAR
VAR_OUTPUT
    nValue : INT;
END_VAR
    IF xReset THEN
        nValue := 0;
    ELSE
        nValue := nValue + 1;
    END_IF;
END_FUNCTION_BLOCK

TYPE
    E_State : (Idle, Running, Error);
    ST_Point : STRUCT
        x : REAL;
        y : REAL;
    END_STRUCT;
END_TYPE
